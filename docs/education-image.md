# 교육 이미지 제작 기록

## 최신 버전 — 교육생 전용 장면

- 선생님과 가리키는 손을 제거하고 모든 인물을 앉아서 컴퓨터로 공부하는 교육생으로 구성했습니다.
- 내장 image_gen 편집 도구를 사용했습니다.
- 적용 파일: `assets/education-community.png`, 해상도 1611 × 976px 유지 확인.
- 홈페이지 대체 텍스트: 교육생들이 컴퓨터로 공부하고 실습하는 교육 이미지.

### 최신 편집 프롬프트

Edit this computer-academy education image. Remove the standing female instructor on the left completely, including her pointing hand. Replace that part of the scene with a seated adult learner quietly studying at their own desktop computer. Show ONLY students/learners studying: nobody standing, instructing, pointing at another person's screen or posing as a teacher. Preserve the two foreground seated learners and two background learners as closely as possible; all should look naturally engaged with their own computer work, focused and relaxed, no camera-facing group pose. Fill the removed instructor area seamlessly with a desk, monitor and seated learner, consistent perspective and lighting. Maintain the bright welcoming Korean computer classroom, soft daylight, ivory walls, natural wood desks, cream and muted coral palette, realistic hands, keyboards and monitors. Preserve the curved muted-coral bottom ribbon and narrow light margin. No text, logos, watermark or webpage elements. CRITICAL output: exactly 1611 pixels wide by 976 pixels tall, preserve original resolution and landscape ratio. Photorealistic editorial education photography.

---

- 적용 파일: `assets/education-community.png`
- 생성 방식: 내장 image_gen 도구의 이미지 편집 기능.
- 기준 이미지: 사용자가 승인한 크림·코럴 홈페이지 시안의 오른쪽 교육 사진.
- 원본 `Desktop/그림1.png`는 적용 작업 시 해당 경로에 없어 승인 시안을 바탕으로 별도 웹용 이미지를 생성했습니다. 생성 모델을 통한 추출이므로 원본과 픽셀이 동일한 잘라내기는 아닙니다.
- 홈페이지 표시: ‘교육 이미지’. 실제 학원 구성원을 촬영한 사진으로 표시하지 않습니다.
- 크기: 1611 × 976px.

## 사용한 프롬프트

Use case: precise-object-edit / background-extraction. Extract ONLY the education group photograph from the upper RIGHT rectangle of this approved website mockup. Output a clean standalone landscape photographic asset matching that photo as closely as possible. Preserve the exact eight people, faces, expressions, clothing, arrangements, trees and building from the reference photo, no additions or replacements. Include the original teal-to-lime green curved ribbon at the bottom and its narrow white margin, but remove the small Korean '교육 이미지' text (the website will render this label separately). Remove ALL webpage content outside the photo: no navigation, no headlines, no buttons, no course cards. No frames, no corner radius, no shadows, no text, no watermark. Full rectangular image with original approximately 1.65:1 landscape aspect ratio, people fully visible without cutting faces. This is an asset extraction for the approved design, not a new scene.


## 2026-11-02 컴퓨터 실습 장면으로 수정

- 내장 image_gen 이미지 편집 도구로 기존 이미지를 수정했습니다.
- 적용 파일: `assets/education-community.png`.
- 해상도: 원본과 동일한 **1611 × 976px**임을 PNG 헤더로 확인했습니다.
- 장면: 강사가 두 교육생의 컴퓨터 실습을 안내하고, 뒤쪽 교육생들이 각자 실습합니다.
- 하단 곡선 장식은 홈페이지와 맞는 코럴색으로 변경했습니다.
- 실제 수업 촬영 사진이 아닌 AI 교육 이미지이며 홈페이지의 ‘교육 이미지’ 표시를 유지합니다.

### 수정 프롬프트

Use case: photorealistic-natural / scene edit. Edit this website hero image to be more appropriate for a Korean COMPUTER EDUCATION ACADEMY rather than an outdoor school group portrait. CRITICAL: output must keep EXACTLY the input pixel resolution 1611 pixels wide by 976 pixels tall (1611x976), same landscape aspect ratio, no reduction in resolution. Replace the outdoor posed group scene with an authentic, friendly indoor computer training classroom. One approachable Korean female instructor around age 40 in a cream blouse and muted coral cardigan is standing beside two seated Korean adult learners (a young adult woman in her 20s and a middle-aged man in his 40s). They are engaged in a real hands-on computer lesson, looking naturally at a desktop monitor; teacher gently pointing toward the screen, learners focused with soft natural smiles. Additional two adult learners quietly working at computers in softly blurred background. Emphasize instruction, learning, computer literacy and practical coding education. Not a group portrait, no staring at camera. Clean modern small academy classroom, real keyboard and mouse, wooden desks, desktop monitors, notebook and pencil. Screen content restrained non-readable spreadsheet or code, no prominent text. Bright soft window daylight, professional candid editorial photography, true-to-life skin and anatomically correct hands. Warm ivory #faf9f5 walls, restrained muted coral #cc785c accent, natural wood, subtle small plant. Compose people and monitors clearly within safe margins, heads not cropped. Retain the source image's curved bottom ribbon silhouette and slim pale lower margin, but recolor its cyan/lime gradient to a flat, tasteful muted coral #cc785c coordinated with the approved homepage design; no green/cyan stripe. Do not add captions, logos, text, watermarks, UI or website elements; the webpage adds the '교육 이미지' caption separately. The scene is an illustrative AI education photo, not a claim of actual academy staff. Final deliverable: high quality landscape PNG, exact 1611x976.
