# Люди для Nitro+

Готовые люди с анимацией для three.js: мужчина и женщина, три уровня детализации (6200, 2000 и 700 треугольников), один вызов рисования на человека.

| Файлы | Что внутри | Сжатый размер |
|---|---|---|
| `athlete.bin`, `athlete0.webp`, `athlete1.webp` | спортсмены: футболка, шорты, гетры, бутсы, причёска; 42 движения | около 420 КБ |
| `soldier.bin`, `soldier0.webp`, `soldier1.webp` | бойцы из Nitro Royale: форма, каска, рюкзак; 9 движений | около 245 КБ |
| `people.js` | загрузка, анимация, перекраска | 13 КБ |
| `trim.mjs` | убирает лишние движения, чтобы файл стал меньше | |

`0` в имени картинки значит мужчина, `1` женщина. Файлы `.bin` сами не сжаты, в диске их сжимает gzip.

## Как пользоваться

```js
import {loadPeople} from './people.js';
const pack = await loadPeople(binBytes, [webp0Bytes, webp1Bytes]);
const p = pack.make(0, {1: 0xc8322b, 2: 0xffffff, 4: 0xc8322b}); // 0 мужчина, 1 женщина; цвета по номерам
scene.add(p.g);                                  // p.g - обычная группа three.js: position, rotation.y
p.play('Jog_Fwd_Loop', {fade: .2, speed: 1});    // плавный переход к движению
p.play('Punch_Jab', {once: true});               // один раз; p.done() скажет, что закончилось
// каждый кадр:
p.lod(расстояниеДоКамеры);
p.update(dt, p => {                              // вторая часть необязательна: поправки поверх движения
  p.turn('spine_02', кватернион);                // довернуть корпус или голову
  p.reach('foot_r', new THREE.Vector3(-.05, .45, .7)); // дотянуться ногой до мяча
  p.reach('hand_l', точка, {pole: кудаЛокоть, rot: поворотКисти});
});
```

- Человек смотрит в `+z`, его правая сторона `-x`, ноги на `y = 0`, рост 1,81 и 1,77 м. Точки для `reach` и `bone` задаются в этих осях, внутри `p.g`.
- Чтобы ноги не скользили: `speed = скорость человека / скорость движения`. Свои скорости: `Walk_Loop` 0,98, `Jog_Fwd_Loop` 5,94, `Sprint_Loop` 8,71, `Crouch_Fwd_Loop` 0,68 м/с.
- Несколько движений сразу: `p.mix([['Walk_Loop', доля, вес], ['Jog_Fwd_Loop', доля, вес]])`, потом `p.flush()` вместо `p.update()`. Доля круга от 0 до 1, у ходьбы и бега она совпадает по шагам.
- Вещь на кости: `p.attach(mesh, 'Head')`. Положение вещи задай заранее для стойки «руки в стороны».
- Цвета спортсмена: 1 футболка, 2 шорты, 3 волосы, 4 гетры, 5 бутсы. Бойца: 1 куртка, 2 не занят, 3 каска. Перекрасить: `p.paint({1: 0x2255cc})`.
- Нужны свет и `outputColorSpace` по умолчанию, материал `MeshLambertMaterial`.

## Движения

Спортсмен: Crouch_Fwd_Loop, Crouch_Idle_Loop, Dance_Loop, Death01, Driving_Loop, Fixing_Kneeling, Hit_Chest, Hit_Head, Idle_Loop, Idle_Talking_Loop, Idle_Torch_Loop, Interact, Jog_Fwd_Loop, Jump_Land, Jump_Loop, Jump_Start, PickUp_Table, Pistol_Aim_Down, Pistol_Aim_Neutral, Pistol_Aim_Up, Pistol_Idle_Loop, Pistol_Reload, Pistol_Shoot, Punch_Cross, Punch_Jab, Push_Loop, Roll, Sitting_Enter, Sitting_Exit, Sitting_Idle_Loop, Sitting_Talking_Loop, Spell_Simple_Enter, Spell_Simple_Exit, Spell_Simple_Idle_Loop, Spell_Simple_Shoot, Sprint_Loop, Swim_Fwd_Loop, Swim_Idle_Loop, Sword_Attack, Sword_Idle, Walk_Formal_Loop, Walk_Loop.

Боец: idle, walk, jog, sprint, cidle, cwalk, air, death, aim.

Удара по мячу, прыжка вратаря и поз с автоматом в бесплатном наборе нет: их делают через `turn` и `reach`. Кости у обоих наборов одинаковые.

Убрать лишнее: `node trim.mjs athlete.bin my.bin Idle_Loop Walk_Loop Jog_Fwd_Loop Sprint_Loop`

## Лицензия

CC0, подробности в `LICENSE.txt`.
