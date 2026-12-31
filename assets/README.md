# Exhibit 2026 cast

[Approved concept sheet](reference/cast.png) · [Front and elevated rear views of the GLBs](reference/models.png)

![Characters from the front and elevated rear, then each accessory from the front and back](reference/models.png)

The GLBs are original, simplified interpretations for the museum. Load them with Three.js GLTFLoader. Each contains its own geometry and materials. Up is +Y, facing is +Z. Floor pivots are at y = 0. Characters are about 2.4 units tall. Play animations on each asset's own scene with a separate AnimationMixer.

## Characters

Chibi B is the guide. His headphones, glasses and coffee are part of [his model](characters/chibi-b.glb).

Visitors are identified by color so the player can supply their own name. From left to right after Chibi B, the choices are [gold](characters/visitor-gold.glb), [coral](characters/visitor-coral.glb), [teal](characters/visitor-teal.glb) and [violet](characters/visitor-violet.glb). All five characters have looping Idle and Walk clips, with no root motion.

## Accessory placement

Choose one accessory per visitor. Find the indicated node using getObjectByName and parent the loaded accessory scene to it at local origin. All four visitor models use the same node names.

| Accessory | Attachment | Clips |
| --- | --- | --- |
| [Camera](accessories/camera.glb) | ChestSocket | Static |
| [Phone](accessories/phone.glb) | HandSocket | Static |
| [Tumbler](accessories/tumbler.glb) | HandSocket | Static |
| [Yo-yo](accessories/yo-yo.glb) | HandSocket | Idle, Held |
| [Sketchbook](accessories/sketchbook.glb) | HandSocket | Static |
| [Teddy bear](accessories/teddy-bear.glb) | HandSocket | Static |
| [Dog](accessories/dog.glb) | CompanionSocket | Idle with wagging tail, Walk |
| [Bird](accessories/bird.glb) | ShoulderSocket | Perch, Fly |

The game controls clip changes and movement. For side switching, move the dog around the player while idle. For flight, move the bird out to the side and upwards while playing Fly, then return it to the shoulder for Perch. Those transitions are not baked into the models.

## Yo-yo motion

![Two-second idle trick from front and rear](reference/yo-yo.gif)

Attach the yo-yo to HandSocket at the default transform. When the player stops, start the visitor’s YoYoIdle and the yo-yo’s Idle together at time zero. Advance both mixers by the same delta. Both clips loop every two seconds. The arm throws and catches while the socket keeps the string vertical.

On movement, stop both trick clips and switch immediately to Walk on the visitor and Held on the yo-yo. Held retracts the string even mid-throw. Use the regular visitor Idle for other accessories. The game must select these clips when movement changes.
