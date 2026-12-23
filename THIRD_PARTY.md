# 第三方资源

项目自身的 MIT 许可证不替代下列资源的原始许可。分发时请保留对应的许可与声明。

| 本地文件 | 上游项目或文件 | 许可说明 |
| --- | --- | --- |
| assets/GreatVibes-Regular.ttf | [Great Vibes](https://github.com/google/fonts/tree/main/ofl/greatvibes)，The Great Vibes Pro Project Authors | [SIL Open Font License 1.1](licenses/GreatVibes-OFL.txt) |
| assets/vision-0.bin | [MediaPipe Tasks Vision 0.10.22-rc.20250304，vision_bundle.mjs](https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/vision_bundle.mjs) | [Apache 2.0 和附带声明](licenses/MediaPipe.txt) |
| assets/vision-1.bin | [vision_wasm_internal.js](https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm/vision_wasm_internal.js) | [MediaPipe 许可](licenses/MediaPipe.txt) |
| assets/vision-2.bin | [vision_wasm_internal.wasm](https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm/vision_wasm_internal.wasm) | [MediaPipe 许可](licenses/MediaPipe.txt) |
| assets/vision-3.bin | [Google MediaPipe Hand Landmarker，float16 v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) | [模型说明](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker#models) · [MediaPipe 许可](licenses/MediaPipe.txt) |

四个 vision 文件分别是上游文件的 gzip 压缩副本。页面在开启手势后从当前站点读取并解压，在本机进行推理。scripts/verify.mjs 中记录了各文件解压后的 SHA-256 摘要。预览图由本项目渲染生成，背景音乐由浏览器实时合成。
