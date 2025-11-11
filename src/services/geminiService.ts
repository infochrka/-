import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Generates 10 advertorial titles using Gemini with Google Search grounding.
 * @param websiteUrl The target website for the advertorial.
 * @param productCategory The product category to be promoted.
 * @returns A promise that resolves to an array of 10 title strings.
 */
export const generateTitles = async (websiteUrl: string, productCategory: string): Promise<string[]> => {
  const model = 'gemini-2.5-flash';
  
  // A more robust prompt that explicitly avoids deep site analysis to prevent errors.
  const prompt = `با استفاده از جستجوی وب، برای یک رپورتاژ آگهی با موضوع '${productCategory}'، ۱۰ عنوان جذاب و بهینه برای سئو پیشنهاد بده. خروجی باید فقط یک لیست شماره‌گذاری شده از عناوین باشد. از تحلیل عمیق وبسایت ${websiteUrl} خودداری کن و فقط روی موضوع تمرکز کن.`;

  console.log("Generating titles with prompt:", prompt);
  
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text;
  console.log("Raw response from title generation:", text);

  // More robust parsing for a numbered list format.
  const titles = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => /^\d+\.\s*/.test(line)) // Filters for lines starting with "1. ", "2. ", etc.
    .map(line => line.replace(/^\d+\.\s*/, '').trim()) // Removes the number prefix
    .filter(Boolean); // Removes any empty strings

  if (titles.length === 0) {
    console.error("Could not extract any titles from the response:", text);
    // Fallback: try to parse any non-empty line if numbered list fails
    const fallbackTitles = text.split('\n').map(line => line.trim()).filter(Boolean);
    if (fallbackTitles.length > 0) return fallbackTitles;
    throw new Error("The AI response did not contain a valid list of titles.");
  }

  return titles;
};


/**
 * Generates an article using Gemini Pro with max thinking budget.
 * @param title The selected title for the article.
 * @param websiteUrl The target website.
 * @param productCategory The product category.
 * @param theme The selected style for the content ('professional', 'engaging', 'minimalist').
 * @param wordCount The desired word count for the article.
 * @param formality The desired formality ('formal', 'semi-formal').
 * @returns A promise that resolves to the generated article content in Markdown format.
 */
export const generateContent = async (title: string, websiteUrl: string, productCategory: string, theme: string, wordCount: string, formality: string): Promise<string> => {
  const model = 'gemini-2.5-pro';

  const themeDescriptions: { [key: string]: string } = {
    professional: 'لحن رسمی، معتبر و متمرکز بر داده‌ها و حقایق.',
    engaging: 'لحن داستانی و محاوره‌ای، استفاده از سوالات و مثال‌های ملموس برای ارتباط با خواننده.',
    minimalist: 'زبان شفاف و مختصر، جملات و پاراگراف‌های کوتاه و رفتن مستقیم به اصل مطلب.'
  };

  const formalityInstruction = formality === 'semi-formal' 
    ? 'لحن نوشتار باید نیمه رسمی، صمیمی و دوستانه باشد. از زبان ساده و قابل فهم برای عموم استفاده کن و گاهی لحن محاوره‌ای به کار ببر.' 
    : 'لحن نوشتار باید کاملا رسمی، معتبر و حرفه‌ای باشد. از به کار بردن عبارات محاوره‌ای خودداری کن.';

  const themeInstruction = themeDescriptions[theme] || themeDescriptions['professional'];

  const prompt = `شما یک نویسنده محتوای سئو و کپی‌رایتر حرفه‌ای و خلاق هستید. یک رپورتاژ آگهی با کیفیت بالا و به طول حدود ${wordCount} کلمه برای وبسایت ${websiteUrl} بنویسید. این رپورتاژ باید بر اساس عنوان زیر باشد: '${title}'. دسته بندی محصول '${productCategory}' است.
  
**دستورالعمل‌های سبک و لحن:**
- **سبک کلی:** ${themeInstruction}
- **سطح رسمیت:** ${formalityInstruction}

**دستورالعمل‌های حیاتی برای نگارش شبیه به انسان (برای جلوگیری از شناسایی توسط هوش مصنوعی):**
1.  **تنوع در سبک نوشتار:** از لحن یکنواخت و رباتیک به شدت پرهیز کن. جملات کوتاه و کوبنده را با جملات بلند و توصیفی ترکیب کن. طول پاراگراف‌ها را متنوع بنویس.
2.  **تزریق شخصیت و احساس:** فقط به بیان حقایق بسنده نکن. با خواننده ارتباط برقرار کن. از سوالات چالشی، حکایت‌های کوتاه (حتی فرضی) و لحنی مطمئن و متخصص استفاده کن. محتوا باید دارای دیدگاه مشخصی باشد، نه یک دانشنامه خشک.
3.  **اصالت و پرهیز از کلی‌گویی:** از بیان جملات کلیشه‌ای و عمومی خودداری کن. مثال‌های عینی و دیدگاه‌های منحصربه‌فرد ارائه بده. فراتر از خلاصه‌سازی اطلاعات موجود برو و یک تحلیل جدید و ارزشمند خلق کن.
4.  **زبان طبیعی:** مانند یک متخصص انسانی بنویس، نه یک مدل زبانی. نوشتار باید روان و طبیعی باشد و با سطح رسمیت تعیین شده هماهنگ باشد.
5.  **پرهیز از تکرار:** به طور فعال از دایره واژگان متنوع استفاده کن و ساختار جملات را تغییر بده تا خواننده خسته نشود.

مقاله را با سرفصل‌های واضح (H2, H3)، پاراگراف‌بندی مناسب و یک فراخوان به عمل (Call to Action) قدرتمند در انتها ساختاردهی کنید. برای قالب‌بندی از مارک‌داون استفاده کنید.`;
  
  console.log("Generating content with prompt:", prompt);

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
    },
  });

  return response.text;
};

/**
 * Analyzes a website to determine if it's a good candidate for an advertorial.
 * @param websiteUrl The website to analyze.
 * @param productCategory The product category for context.
 * @returns A promise that resolves to a Markdown string with the analysis and recommendation.
 */
export const analyzeAdvertorialValue = async (websiteUrl: string, productCategory: string): Promise<string> => {
  const model = 'gemini-2.5-pro';

  const prompt = `شما یک متخصص ارشد سئو (SEO) هستید. وظیفه شما تحلیل کیفی وبسایت ${websiteUrl} است تا مشخص شود آیا این سایت برای انتشار رپورتاژ آگهی در مورد محصولی با دسته بندی '${productCategory}' مناسب است یا خیر.
  
  تحلیل خود را بر اساس فاکتورهای زیر انجام دهید:
  1.  **کیفیت و عمق محتوا:** آیا محتوای سایت تخصصی، معتبر و به‌روز است؟
  2.  **ارتباط موضوعی (Relevance):** آیا موضوع اصلی سایت با دسته بندی محصول ما (${productCategory}) همخوانی دارد؟
  3.  **تجربه کاربری (UX):** آیا طراحی سایت حرفه‌ای و کاربرپسند است؟ سرعت بارگذاری و نمایش در موبایل چطور به نظر می‌رسد؟
  4.  **نشانه‌های اعتبار (Authority Signals):** آیا سایت دارای بخش "درباره ما" شفاف، اطلاعات تماس و نویسندگان مشخص است؟ آیا به نظر می‌رسد که یک منبع قابل اعتماد در حوزه خود باشد؟
  5.  **پرچم‌های قرمز (Red Flags):** آیا سایت حاوی تبلیغات بیش از حد، محتوای بی‌کیفیت یا نشانه‌هایی از اسپم است؟

  خروجی شما باید به زبان فارسی و با فرمت مارک‌داون باشد. پاسخ خود را به این صورت ساختاردهی کنید:

  ### توصیه نهایی
  یک جمله واضح که مشخص کند آیا این سایت برای رپورتاژ **مناسب**، **نامناسب** و یا **با احتیاط** است.

  ### تحلیل دقیق
  - **نقاط قوت:** لیستی از دلایل مثبت بودن سایت برای رپورتاژ.
  - **نقاط ضعف:** لیستی از دلایل منفی یا ریسک‌های موجود.
  - **جمع‌بندی:** یک پاراگراف کوتاه که تحلیل شما را خلاصه می‌کند.
  `;

  console.log("Analyzing website with prompt:", prompt);

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
    },
  });

  return response.text;
};

/**
 * Refines user-edited content using Gemini.
 * @param editedContent The content edited by the user.
 * @param formality The desired formality ('formal', 'semi-formal').
 * @returns A promise that resolves to the final, polished version of the content in Markdown format.
 */
export const refineContent = async (editedContent: string, formality: string): Promise<string> => {
  const model = 'gemini-2.5-pro';

  const formalityInstruction = formality === 'semi-formal' 
    ? 'لحن نهایی باید نیمه رسمی، صمیمی و دوستانه باشد.' 
    : 'لحن نهایی باید کاملا رسمی، معتبر و حرفه‌ای باشد.';

  const prompt = `شما یک ویراستار و نویسنده ارشد محتوا هستید. متن زیر توسط یک کاربر ویرایش شده است. وظیفه شما این است که متن را با هدف **انسانی‌سازی** و **افزایش کیفیت** بازبینی کنید.

این مراحل را دنبال کن:
1.  **حفظ پیام اصلی:** نکات و ویرایش‌های کلیدی کاربر را حفظ کن.
2.  **اصلاح و پولیش:** هرگونه خطای گرامری، املایی یا نگارشی باقی‌مانده را برطرف کن.
3.  **تزریق ویژگی‌های انسانی (مهم‌ترین بخش):** متن را بازنویسی کن تا:
    -   **ساختار جملات و طول آنها متنوع شود.** الگوهای یکنواخت را بشکن.
    -   **شخصیت و لحن قوی‌تری پیدا کند.** بسته به محتوا، آن را جذاب‌تر، مطمئن‌تر یا تخصصی‌تر جلوه بده.
    -   **عبارات کلیشه‌ای** با زبان دقیق‌تر و تأثیرگذارتری جایگزین شوند.
    -   **جریان و خوانایی متن** طبیعی‌تر به نظر برسد.
    -   **واژگان تکراری** حذف شوند.
    -   **لحن آن با دستورالعمل زیر مطابقت پیدا کند: ${formalityInstruction}**

نسخه نهایی و بهینه‌سازی شده را با حفظ کامل فرمت مارک‌داون (سرفصل‌ها، لیست‌ها و غیره) برگردان.

متن کاربر برای بازبینی:
---
${editedContent}
---`;

  console.log("Refining content with prompt:", prompt);

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
    },
  });

  return response.text;
};
