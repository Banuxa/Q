# Монстры для Nitro+

40 готовых монстров с движениями, формат glb. Как они выглядят: `preview.jpg`.

- Автор моделей и движений: Quaternius (https://quaternius.com). Лицензия CC0 1.0, текст в `CC0-1.0.txt`: можно использовать и публиковать, указывать автора не обязательно.
- Взяты из пакета npm `@netforge/asset-library-files` 0.2.0 (папка `library/lowpoly`), файлы не изменены. В его NOTICE записано, что модели опубликованы самим Quaternius на Poly Pizza с пометкой CC0.
- Сетка сжата (`EXT_meshopt_compression`), для загрузки в three.js нужен `MeshoptDecoder`:

```js
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder);
const g = await l.parseAsync(arrayBuffer, '');   // g.scene, g.animations
```

- Для игры лучше взять только нужных монстров и движения. Так сделано в ролике: `../intro/models.mjs` вырезает и сжимает, `../intro/model.js` сглаживает сетку и двигает кости.
- Рост у моделей разный, масштаб подбирать под игру.

| Файл | Движения |
|---|---|
| alien_big | Death, Duck, HitReact, Idle, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Walk, Wave, Weapon, Yes |
| armored_bee | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| bat | Bat_Attack, Bat_Death, Bat_Flying, Bat_Hit |
| blob_alien | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| blob_ninja | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| blob_orc | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| blob_wizard | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| blob_yeti | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| crab | Bite_Front, Bite_InPlace, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| demon | Death, Duck, HitReact, Idle, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Walk, Wave, Weapon, Yes |
| demon_blue | Death, Duck, HitReact, Idle, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Walk, Wave, Weapon, Yes |
| dragon | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| dragon_whelp | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| fluffy_flyer | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| ghost | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| ghost_skull | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| goblin | Attack, Death, HitRecieve, Idle, Jump, Run, Walk |
| imp | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| jelly_flyer | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| mushroom_imp | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| mushroom_king | Death, Duck, HitReact, Idle, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Walk, Wave, Weapon, Yes |
| ninja_brute | Death, Duck, HitReact, Idle, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Walk, Wave, Weapon, Yes |
| orc_brute | Death, Duck, HitReact, Idle, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Walk, Wave, Weapon, Yes |
| pebble_flyer | Death, Fast_Flying, Flying_Idle, Headbutt, HitReact, No, Punch, Yes |
| raptor | Velociraptor_Attack, Velociraptor_Death, Velociraptor_Idle, Velociraptor_Jump, Velociraptor_Run, Velociraptor_Walk |
| skeleton | Skeleton_Attack, Skeleton_Death, Skeleton_Idle, Skeleton_Running, Skeleton_Spawn |
| skeleton_crew | Dea, Duck, , Idle, CharacterArmatur, CharacterArmature, Jump, No, Pun, Run, Swo, Walk, Wave, Yes |
| skeleton_grunt | Attack, Death, HitRecieve, Idle, Jump, Run, Walk |
| skull_hopper | Bite_Front, Bite_InPlace, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| slime_drop | Slime_Attack, Slime_Death, Slime_Idle, Slime_Walk |
| slime_green | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| slime_horned | Bite_Front, Bite_InPlace, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| slime_pink | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| slime_spiky | Bite_Front, Dance, Death, HitRecieve, Idle, Jump, No, Walk, Yes |
| trex | TRex_Attack, TRex_Death, TRex_Idle, TRex_Jump, TRex_Run, TRex_Walk |
| triceratops | Triceratops_Attack, Triceratops_Death, Triceratops_Idle, Triceratops_Jump, Triceratops_Run, Triceratops_Walk |
| wyvern | Dragon_Attack, Dragon_Death, Dragon_Flying, Dragon_Hit |
| yeti | Death, Duck, HitReact, Idle, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Walk, Wave, Weapon, Yes |
| zombie | Crawl, Death, HitReact, Idle, Idle_Attack, Jump, Jump_Idle, Jump_Land, No, Punch, Run, Run_Arms, Walk, Wave, Yes, Run_Attack |
| zombie_grunt | Attack, Death, HitRecieve, Idle, Jump, Run, Walk |
