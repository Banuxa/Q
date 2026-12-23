// ЗАГЛУШКА флешбека игр позади логотипа: цветные карточки вместо сценок. Настоящий ролик подставить сюда же: el на весь экран, draw(t) по времени t, LEN секунд
const CARDS=[['Рояль','#5f7d3a','#b8d3e8'],['Гонки','#3b0f5c','#ff3fc4'],['Футбол','#1f7a2c','#f2b21c'],['Дракон','#2a0d06','#ff7a1c'],['Снег','#8fa6bd','#ffffff']],STEP=.27;
export const LEN=3;
export class Flash{
  constructor(){this.el=document.createElement('div');this.el.className='fb';this.b=document.createElement('b');const s=document.createElement('small');s.textContent='здесь будет флешбек игр';this.el.append(this.b,s);this.i=-1}
  draw(t){const i=Math.floor(t/STEP),k=t/STEP-i;if(i!==this.i){this.i=i;const [n,a,c]=CARDS[i%CARDS.length];this.b.textContent=n;this.el.style.background=`linear-gradient(${i*47}deg,${a} 55%,${c})`}this.b.style.transform=`scale(${1.25-.2*k})`}
}
