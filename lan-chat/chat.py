#!/usr/bin/env python3
"""Простой чат для двух компьютеров в локальной сети. Только стандартная библиотека.

    python3 chat.py              — сервер (ждёт собеседника)
    python3 chat.py 192.168.1.5  — клиент (подключается к серверу)

Протокол: JSON-строки, разделённые "\\n":
    {"type": "hello",  "name": "Аня"}
    {"type": "msg",    "text": "привет", "time": "12:34"}
    {"type": "system", "text": "Аня вышла из чата"}
"""
import argparse
import getpass
import json
import os
import queue
import socket
import subprocess
import sys
import threading
import time

try:
    import readline  # стрелки и редактирование строки ввода; история только в памяти
except ImportError:
    readline = None

TTY = sys.stdin.isatty() and sys.stdout.isatty()
MAX_LINE = 64 * 1024
out_lock = threading.Lock()
lines = queue.Queue()  # строки, введённые пользователем; None — конец ввода


def now():
    return time.strftime("%H:%M")


def show(text):
    """Печатает строку, не ломая то, что пользователь сейчас набирает."""
    with out_lock:
        if TTY:
            buf = readline.get_line_buffer() if readline else ""
            sys.stdout.write("\r\033[K" + text + "\n" + buf)
        else:
            sys.stdout.write(text + "\n")
        sys.stdout.flush()


def read_stdin():
    while True:
        try:
            lines.put(input())
        except (EOFError, KeyboardInterrupt):
            lines.put(None)
            return


def local_ips():
    ips = []
    try:
        ips = subprocess.run(["hostname", "-I"], capture_output=True, text=True, timeout=3).stdout.split()
    except (OSError, subprocess.SubprocessError):
        pass
    if not ips:  # запасной способ: узнать адрес исходящего интерфейса (пакеты не отправляются)
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
                s.connect(("10.255.255.255", 1))
                ips = [s.getsockname()[0]]
        except OSError:
            pass
    return [ip for ip in ips if ":" not in ip and not ip.startswith("127.")]


def send(sock, **obj):
    try:
        sock.sendall((json.dumps(obj, ensure_ascii=False) + "\n").encode("utf-8"))
        return True
    except OSError:
        return False


def receiver(sock, state):
    """Читает JSON-строки от собеседника, пока соединение живо."""
    buf = b""
    try:
        while True:
            chunk = sock.recv(4096)
            if not chunk:
                break
            buf += chunk
            if len(buf) > MAX_LINE and b"\n" not in buf:
                break
            while b"\n" in buf:
                raw, buf = buf.split(b"\n", 1)
                try:
                    m = json.loads(raw.decode("utf-8"))
                except (UnicodeDecodeError, json.JSONDecodeError):
                    continue
                kind, text = m.get("type"), str(m.get("text", ""))
                if kind == "hello":
                    state["peer"] = str(m.get("name", "")).strip()[:40] or "собеседник"
                    state["peer_ready"].set()
                elif kind == "msg" and state["peer_ready"].is_set():
                    show(f"[{str(m.get('time') or now())[:5]}] {state['peer']}: {text}")
                elif kind == "system":
                    show(f"[{now()}] * {text}")
    except OSError:
        pass
    state["closed"].set()


def next_line(state):
    """Ждёт строку ввода; возвращает None, если соединение закрылось."""
    while not state["closed"].is_set():
        try:
            return lines.get(timeout=0.2)
        except queue.Empty:
            pass
    return None


def session(sock):
    """Один разговор. Возвращает True, если пользователь сам вышел (/quit или конец ввода)."""
    state = {"peer": "", "peer_ready": threading.Event(), "closed": threading.Event()}
    threading.Thread(target=receiver, args=(sock, state), daemon=True).start()
    while not lines.empty():  # то, что набрали до соединения, не считается
        lines.get_nowait()

    show("Соединение установлено.")
    with out_lock:
        sys.stdout.write("Твоё имя: ")
        sys.stdout.flush()
    name = next_line(state)
    if name is None:
        return not state["closed"].is_set()
    name = name.strip()[:40] or os.environ.get("USER") or getpass.getuser() or "аноним"
    send(sock, type="hello", name=name)
    if not state["peer_ready"].is_set():
        show("Ждём, пока собеседник введёт имя…")
    while not state["peer_ready"].wait(0.2):
        if state["closed"].is_set():
            return False
        while not lines.empty():
            if lines.get_nowait() is None:
                return True
            show("(сообщение не отправлено: собеседник ещё вводит имя)")
    show(f"Ты общаешься с {state['peer']}. /quit — выход.")

    while True:
        text = next_line(state)
        if text is None:  # соединение закрыто собеседником или конец ввода
            if state["closed"].is_set():
                show(f"[{now()}] * {state['peer']} отключился.")
                return False
            text = "/quit"
        text = text.strip()
        if not text:
            continue
        if text == "/quit":
            send(sock, type="system", text=f"{name} вышел(а) из чата")
            return True
        stamp = now()
        if TTY:  # заменить набранную строку на оформленную
            with out_lock:
                sys.stdout.write("\033[1A\033[K")
        show(f"[{stamp}] Ты: {text}")
        if not send(sock, type="msg", text=text, time=stamp):
            show("Не удалось отправить: соединение потеряно.")
            return False


def close(sock):
    try:
        sock.shutdown(socket.SHUT_RDWR)
    except OSError:
        pass
    sock.close()


def run_server(port):
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        srv.bind(("0.0.0.0", port))
    except OSError as e:
        sys.exit(f"Не удалось открыть порт {port}: {e.strerror}. Попробуй другой: python3 chat.py --port {port + 1}")
    srv.listen(1)
    srv.settimeout(0.5)
    ips = local_ips()
    print(f"Сервер запущен, порт {port}.")
    if ips:
        print("IP этого компьютера в локальной сети: " + ", ".join(ips))
        extra = f" --port {port}" if port != 5000 else ""
        print(f"На втором компьютере запусти: python3 chat.py {ips[0]}{extra}")
    else:
        print("Не удалось определить IP. Посмотри его командой: hostname -I")
    while True:
        print("Жду собеседника… (Ctrl+C — выход)")
        while True:
            try:
                conn, addr = srv.accept()
                break
            except socket.timeout:
                while not lines.empty():  # /quit или конец ввода, пока ждём собеседника
                    cmd = lines.get_nowait()
                    if cmd is None or cmd.strip() == "/quit":
                        return
        conn.settimeout(None)
        print(f"Подключился {addr[0]}.")
        quit_ = session(conn)
        close(conn)
        if quit_:
            return
        print("Собеседник отключился.")


def run_client(host, port):
    try:
        sock = socket.create_connection((host, port), timeout=5)
    except (OSError, ValueError) as e:
        reason = getattr(e, "strerror", None) or str(e) or e.__class__.__name__
        sys.exit(f"Не удалось подключиться к {host}:{port} — проверь IP, порт и ping ({reason}).")
    sock.settimeout(None)
    session(sock)
    close(sock)


def main():
    p = argparse.ArgumentParser(description="Чат для двух компьютеров в локальной сети.")
    p.add_argument("host", nargs="?", help="IP сервера; без него программа сама становится сервером")
    p.add_argument("--port", type=int, default=5000, help="порт (по умолчанию 5000)")
    a = p.parse_args()
    threading.Thread(target=read_stdin, daemon=True).start()
    code = 0
    try:
        if a.host:
            run_client(a.host, a.port)
        else:
            run_server(a.port)
        print("Выход.")
    except KeyboardInterrupt:
        print("\nВыход.")
    except SystemExit as e:  # понятная ошибка без трейсбека
        print(e.code, file=sys.stderr)
        code = 1
    sys.stdout.flush()
    sys.stderr.flush()
    os._exit(code)  # поток чтения stdin может быть заблокирован в input()


if __name__ == "__main__":
    main()
