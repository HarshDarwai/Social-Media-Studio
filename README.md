This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).



# Cuemath Social Media Studio - Project Write-up

## What I Built & The Problem Picked
I chose **Problem 2: The Social Media Studio**. Cuemath's brand relies heavily on a constant stream of high-quality educational content for parents. However, bridging the gap between a "messy" educational idea (like the forgetting curve) and a polished, branded, multi-slide carousel is a slow, manual design process. 

I built a full-stack web application that solves this bottleneck. The Studio takes rough text input, allows the user to select a format (1:1 Post, 9:16 Story, or Carousel), uses an AI model to structure the storytelling and generate the copy, and instantly renders editable, brand-consistent HTML/CSS creatives that can be exported directly to PNGs.

## Key Decisions and Tradeoffs
1. **Dynamic DOM Rendering vs. Backend Image Generation**
   - *Decision:* I chose to render the creatives using React components and CSS rather than generating flat images entirely via a backend AI API (like DALL-E) or a canvas library like Fabric.js.
   - *Tradeoff:* While rendering via DOM requires integrating a library like `html-to-image` for export, it allows for **instant editability**. Users can click a slide to fix typos, change brand background colors, or swap specific assets without waiting 10-15 seconds for an AI to regenerate a whole new image.
2. **Vanilla CSS Modules vs. Tailwind CSS**
   - *Decision:* I strictly used Vanilla CSS Modules with CSS Variables instead of a utility-first framework like Tailwind.
   - *Tradeoff:* It takes slightly longer to write custom CSS classes, but it results in cleaner JSX and allows for absolute, centralized control over the Cuemath brand design system (colors, spacing, and typography) directly at the `:root` level.
3. **Structured JSON Output from AI**
   - *Decision:* I enforced a strict JSON schema in the OpenAI system prompt.
   - *Tradeoff:* LLMs can sometimes hallucinate formatting. By forcing JSON, I risk an occasional parse error (which I caught with try/catch blocks), but it guarantees that the frontend knows exactly what is a "Hook", what is "Body text", and what is a "Takeaway", enabling the programmatic rendering of Carousels.

## What I'd Improve or Add with More Time
- **Image Generation Integration:** Currently, the system uses Unsplash placeholders for background imagery. With more time, I would connect the "Regenerate Image" button directly to DALL-E 3 or Midjourney's API to generate bespoke illustrations based on the slide's specific copy.
- **Drag-and-Drop Reordering:** I'd implement `dnd-kit` to allow users to drag and drop carousel slides to reorder the story flow visually.
- **Brand Asset Library:** A side panel containing Cuemath logos, math doodles, and verified brand assets that users could drag directly onto the canvas.
- **Authentication & Saving:** Connecting a database (like Supabase or PostgreSQL) so users can save creatives as "Drafts" and collaborate with the marketing team before exporting.

## Interesting Challenges & Solutions
**Challenge:** Exporting the React DOM to a high-quality Image.
Browsers are notoriously tricky when it comes to capturing DOM elements exactly as they look, especially when dealing with external image URLs (CORS issues) and custom web fonts.
**Solution:** I utilized `html-to-image` but had to carefully engineer the CSS. I ensured that all absolute positioning and background overlays were constrained within their parent containers (`overflow: hidden`). I also looped through the slides asynchronously during export, adding a slight delay between downloads so the browser wouldn't throttle or drop the quality when downloading a 6-slide carousel all at once.

**Challenge:** Making the AI respect the Carousel Storytelling format.
Initially, the AI would just dump the whole concept onto the first slide.
**Solution:** I heavily engineered the system prompt to explicitly define the "Hook, Build, Takeaway" framework. By breaking the expected JSON response into an array of strictly defined `slides`, the AI was forced to pace the narrative properly across multiple frames.
