document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let clothingImages = [];
    let backgroundImage = null;
    let isGenerating = false;

    // --- Elements ---
    const clothingInput = document.getElementById('clothing-input');
    const clothingPreviews = document.getElementById('clothing-previews');
    const clothingCount = document.getElementById('clothing-count');

    const bgInput = document.getElementById('bg-input');
    const bgEmptyState = document.getElementById('bg-empty-state');
    const bgPreviewImg = document.getElementById('bg-preview-img');
    const removeBgBtn = document.getElementById('remove-bg-btn');
    const bgStatus = document.getElementById('bg-status');

    const generateBtn = document.getElementById('generate-btn');
    const btnText = document.getElementById('btn-text');
    const btnIcon = document.getElementById('btn-icon');
    const btnSpinner = document.getElementById('btn-spinner');

    const resultsSection = document.getElementById('results-section');
    const resultsGrid = document.getElementById('results-grid');

    // --- Configuration ---
    const MAX_CLOTHING_IMAGES = 3;

    // --- Event Listeners ---

    // Clothing Upload
    clothingInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        // Validation needed here for max length logic
        // For now, we append/overwrite
        const remainingSlots = MAX_CLOTHING_IMAGES - clothingImages.length;

        if (files.length > remainingSlots) {
            alert(`最多只能再上傳 ${remainingSlots} 張服裝圖片。`);
            // We take only what fits
            const fittingFiles = files.slice(0, remainingSlots);
            addClothingImages(fittingFiles);
        } else {
            addClothingImages(files);
        }

        e.target.value = ''; // Reset input
    });

    // Background Upload
    bgInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            setBackgroundImage(file);
        }
        e.target.value = '';
    });

    removeBgBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent triggering upload click
        removeBackgroundImage();
    });

    generateBtn.addEventListener('click', async () => {
        if (isGenerating) return;
        if (clothingImages.length === 0) {
            alert('請至少上傳一張服裝圖片！');
            return;
        }

        setLoadingState(true);
        resultsGrid.innerHTML = '';
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Show 3 skeleton loaders immediately
        for (let i = 0; i < 3; i++) {
            const skeleton = document.createElement('div');
            skeleton.id = `result-skeleton-${i}`;
            skeleton.className = 'bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 animate-pulse';
            skeleton.innerHTML = `
                <div class="aspect-[2/3] bg-gray-100 flex flex-col items-center justify-center space-y-3">
                    <svg class="animate-spin h-8 w-8 text-brand-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span class="text-xs text-gray-500 font-medium">圖片生成中...</span>
                </div>
                <div class="p-4">
                    <div class="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
            `;
            resultsGrid.appendChild(skeleton);
        }

        try {
            await generateNanoBananaImages((index, url) => {
                renderSingleResult(index, url);
            });
        } catch (error) {
            console.error(error);
            // alert('生成失敗，請稍後再試。'); // Error is already handled inside generateNanoBananaImages
        } finally {
            setLoadingState(false);
        }
    });


    // --- Functions ---

    function addClothingImages(files) {
        clothingImages = [...clothingImages, ...files];
        renderClothingPreviews();
    }

    function removeClothingImage(index) {
        clothingImages = clothingImages.filter((_, i) => i !== index);
        renderClothingPreviews();
    }

    function renderClothingPreviews() {
        clothingPreviews.innerHTML = '';
        clothingCount.textContent = `${clothingImages.length}/${MAX_CLOTHING_IMAGES}`;

        if (clothingImages.length > 0) {
            clothingPreviews.classList.remove('hidden');
        } else {
            clothingPreviews.classList.add('hidden');
        }

        clothingImages.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const div = document.createElement('div');
                div.className = 'relative group aspect-square rounded-lg overflow-hidden border border-gray-200';
                div.innerHTML = `
                    <img src="${e.target.result}" class="w-full h-full object-cover" alt="Clothing ${index + 1}">
                    <button onclick="removeClothingImageWrapped(${index})" class="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition shadow-sm hover:bg-red-600">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                    <div class="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-[10px] px-2 py-1 truncate">
                        ${file.name}
                    </div>
                `;
                clothingPreviews.appendChild(div);
            };
            reader.readAsDataURL(file);
        });
    }

    // Window scope function for inline onclick
    window.removeClothingImageWrapped = (index) => {
        removeClothingImage(index);
    };

    function setBackgroundImage(file) {
        backgroundImage = file;

        const reader = new FileReader();
        reader.onload = (e) => {
            bgPreviewImg.src = e.target.result;
            bgPreviewImg.classList.remove('hidden');
            bgEmptyState.classList.add('hidden');
            removeBgBtn.classList.remove('hidden');
            bgStatus.textContent = "已選擇";
            bgStatus.className = "text-xs font-medium bg-green-100 text-green-700 px-2 py-1 rounded-full";
        };
        reader.readAsDataURL(file);
    }

    function removeBackgroundImage() {
        backgroundImage = null;
        bgPreviewImg.src = '';
        bgPreviewImg.classList.add('hidden');
        bgEmptyState.classList.remove('hidden');
        removeBgBtn.classList.add('hidden');
        bgStatus.textContent = "未選擇";
        bgStatus.className = "text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-full";
        bgInput.value = ''; // Ensure change event can fire again for same file
    }

    function setLoadingState(loading) {
        isGenerating = loading;
        generateBtn.disabled = loading;

        if (loading) {
            btnText.textContent = 'Nano Banana 正在處理中...';
            btnIcon.classList.add('hidden');
            btnSpinner.classList.remove('hidden');
            generateBtn.classList.add('cursor-not-allowed', 'opacity-75');
        } else {
            btnText.textContent = '合成圖片 (Generate)';
            btnIcon.classList.remove('hidden');
            btnSpinner.classList.add('hidden');
            generateBtn.classList.remove('cursor-not-allowed', 'opacity-75');
        }
    }

    function compressImage(file, maxWidth = 1024, maxHeight = 1024, quality = 0.8) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    // Calculate new dimensions
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth || height > maxHeight) {
                        if (width / height > maxWidth / maxHeight) {
                            height = Math.round((height * maxWidth) / width);
                            width = maxWidth;
                        } else {
                            width = Math.round((width * maxHeight) / height);
                            height = maxHeight;
                        }
                    }

                    // Draw to canvas
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    // Get base64 string
                    const dataUrl = canvas.toDataURL('image/jpeg', quality);
                    const base64String = dataUrl.split(',')[1];
                    resolve({ mimeType: 'image/jpeg', data: base64String }); // Gemini API requires camelCase mimeType
                };
                img.onerror = (err) => reject(err);
            };
            reader.onerror = error => reject(error);
        });
    }

    async function generateNanoBananaImages(onImageGenerated) {
        // 使用我們剛建立好的 Deno Deploy 作為代理伺服器
        const endpoint = `https://clever-hawk-11.seanccl1224-cmyk.deno.net/`;

        try {
            // 1. Prepare parts array with text prompt
            const parts = [
                { "text": "Please generate a highly realistic, high-quality fashion editorial image showing a beautiful young Chinese female model from Hong Kong, aged between 25 and 30 years old, wearing these exact clothes. If a background is provided, place her naturally in that background scene. Ensure her face is highly detailed and beautiful." }
            ];

            // 2. Add clothing images (Compressed)
            for (const file of clothingImages) {
                const base64Data = await compressImage(file, 1024, 1024, 0.8);
                parts.push({ "inlineData": base64Data }); // API requires 'inlineData' over 'inline_data'
            }

            // 3. Add background image if it exists (Compressed)
            if (backgroundImage) {
                const base64Data = await compressImage(backgroundImage, 1024, 1024, 0.8);
                parts.push({ "inlineData": base64Data }); // API requires 'inlineData' over 'inline_data'
            }

            const requestBody = {
                "contents": [
                    {
                        "parts": parts
                    }
                ]
            };

            // Helper function to fetch with retries
            const fetchWithRetry = async (url, options, retries = 3) => {
                for (let i = 0; i < retries; i++) {
                    try {
                        const response = await fetch(url, options);
                        if (!response.ok) {
                            const errorData = await response.json();
                            console.warn(`Attempt ${i + 1} failed:`, errorData);
                            // If it's a 400 Bad Request or 403 Forbidden, no point in retrying
                            if (response.status === 400 || response.status === 403) {
                                throw new Error(`API Request failed with status: ${response.status}\nMessage: ${errorData.error?.message || JSON.stringify(errorData)}`);
                            }
                            if (i === retries - 1) throw new Error(`API Request failed with status: ${response.status}`);
                            // Wait before retrying (exponential backoff could be added here)
                            await new Promise(res => setTimeout(res, 1000 * (i + 1)));
                            continue;
                        }
                        return response;
                    } catch (err) {
                        if (i === retries - 1) throw err;
                        // For non-HTTP error like network failure
                        await new Promise(res => setTimeout(res, 1000 * (i + 1)));
                    }
                }
            };

            // We need 3 images, so we'll make 3 separate requests
            // Wait for all 3 images to generate concurrently while calling onImageGenerated when each is done
            const promises = Array.from({ length: 3 }).map(async (_, index) => {
                try {
                    const response = await fetchWithRetry(endpoint, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(requestBody)
                    });

                    const data = await response.json();

                    // Extract Base64 from response
                    const candidate = data.candidates?.[0];
                    const part = candidate?.content?.parts?.find(p => p.inline_data || p.inlineData);

                    const imageData = part ? (part.inlineData || part.inline_data) : null;

                    if (imageData) {
                        const mimeType = imageData.mimeType || imageData.mime_type || 'image/jpeg';
                        const url = `data:${mimeType};base64,${imageData.data}`;
                        if (onImageGenerated) onImageGenerated(index, url);
                        return url;
                    } else {
                        throw new Error("No image data found in API response");
                    }
                } catch (err) {
                    console.error(`Error generating image ${index + 1}:`, err);
                    // Update the skeleton to show error
                    if (onImageGenerated) onImageGenerated(index, null, err);
                    throw err;
                }
            });

            const generatedImageUrls = await Promise.all(promises);
            return generatedImageUrls;

        } catch (error) {
            console.error("Error generating images:", error);

            const errorMsg = error.message || error.toString();
            alert('系統錯誤！部分圖片可能無法生成：\n' + errorMsg + '\n\n(如果出現 500 錯誤，請確認你有在 Cloudflare 後台 設定 GEMINI_API_KEY 變數)');
            throw error;
        }
    }

    function renderSingleResult(index, url, error = null) {
        const skeleton = document.getElementById(`result-skeleton-${index}`);
        if (!skeleton) return;

        const card = document.createElement('div');
        card.className = 'bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 animate-fade-in group';

        if (error || !url) {
            card.innerHTML = `
                <div class="aspect-[2/3] bg-red-50 flex flex-col items-center justify-center p-4 text-center border-b border-gray-100">
                    <svg class="w-8 h-8 text-red-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <span class="text-sm font-medium text-red-600">生成失敗</span>
                    <span class="text-xs text-red-400 mt-1 line-clamp-2">${error ? (error.message || '未知錯誤') : '圖片無法載入'}</span>
                </div>
                <div class="p-4">
                    <div class="flex justify-between items-center">
                        <span class="text-sm font-medium text-gray-500">Variation ${index + 1}</span>
                    </div>
                </div>
            `;
        } else {
            card.innerHTML = `
                <div class="aspect-[2/3] overflow-hidden relative bg-gray-100">
                    <img src="${url}" class="w-full h-full object-cover transition duration-700 group-hover:scale-105" alt="Generated Model ${index + 1}">
                    <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
                </div>
                <div class="p-4">
                    <div class="flex justify-between items-center">
                        <span class="text-sm font-medium text-gray-500">Variation ${index + 1}</span>
                        <a href="${url}" download="model_${index + 1}.jpg" target="_blank" class="text-brand-600 hover:text-brand-700 text-sm font-semibold flex items-center transition">
                            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            下載
                        </a>
                    </div>
                </div>
            `;
        }

        skeleton.replaceWith(card);
    }
});
