# Exhibit 2026 cast

[Approved concept sheet](reference/cast.png) · [Front and elevated rear views of the GLBs](reference/models.png)

![Characters from the front and elevated rear, then each accessory from the front and back](reference/models.png)

The GLBs are original, simplified interpretations for the museum. Load them with Three.js GLTFLoader. Each contains its own geometry and materials. Up is +Y, facing is +Z. Floor pivots are at y = 0. Characters are about 2.4 units tall. Play animations on each asset's own scene with a separate AnimationMixer.

## Characters

ChiB (pronounced “chee-B”) is the guide. His headphones, glasses and coffee are part of [his model](characters/chib.glb).

Visitors are identified by color so the player can supply their own name. From left to right after ChiB, the choices are [gold](characters/visitor-gold.glb), [coral](characters/visitor-coral.glb), [teal](characters/visitor-teal.glb) and [violet](characters/visitor-violet.glb). All five characters have looping Idle and Walk clips, with no root motion.

## Conversation framing

Use a camera push-in for the first greeting and major story moments. Keep the visitor in the frame when space permits. For short remarks, keep the exploration camera in place and show a live close-up of ChiB next to the dialogue. Return to the previous view when the conversation ends.

ChiB has four clips. Select by name. Use Walk while approaching the visitor, play Welcome once for the wave, use Talk during subsequent lines, and return to Idle between lines. The facial movement is stylized and has no audio track. The app controls camera changes and dialogue timing.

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

The game controls clip changes and movement. Widget walks when the visitor walks and wags his tail at rest. When switching sides at rest, walk Widget behind the visitor. Move only the dog relative to the socket. Keep the visitor’s position and facing unchanged. For flight, move Pixel the bird out to the side and upwards while playing Fly, then return it to the shoulder for Perch. Those transitions are not baked into the models.

## Yo-yo motion

![Two-second idle trick from front and rear](reference/yo-yo.gif)

Attach the yo-yo to HandSocket at the default transform. When the player stops, start the visitor’s YoYoIdle and the yo-yo’s Idle together at time zero. Advance both mixers by the same delta. Both clips loop every two seconds. The arm throws and catches while the socket keeps the string vertical.

On movement, stop both trick clips and switch immediately to Walk on the visitor and Held on the yo-yo. Held retracts the string even mid-throw. Use the regular visitor Idle for other accessories. The game must select these clips when movement changes.
