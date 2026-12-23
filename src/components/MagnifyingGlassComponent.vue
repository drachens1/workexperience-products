<script lang="ts" setup>
import { useElementSize, useMouse } from '@vueuse/core';
import { useTemplateRef, computed, watch } from 'vue';

const props = defineProps(['src'])

const glassZoom = 3;

const currentGalleryImg = useTemplateRef("currentGalleryImg");

const { 
    width: currentGalleryImgWidth,
    height: currentGalleryImgHeight 
} = useElementSize(currentGalleryImg);

const glass = useTemplateRef("glass");

const {
    x: mouseX,
    y: mouseY,
    sourceType: mouseSource
} = useMouse()

const glassWidth = computed(() => {
    if (!glass.value || !currentGalleryImg.value) return 0;

    return glass.value.offsetWidth / 2
})

const glassHeight = computed(() => {
    if (!glass.value || !currentGalleryImg.value) return 0;

    return glass.value.offsetHeight / 2
})

const galleryMouseX = computed(() => {
    if (!currentGalleryImg.value) return 0;
    
    let x = mouseX.value - currentGalleryImg.value.getBoundingClientRect().x;
    if (x < 0) {
        x = 0
    } else if (x > currentGalleryImg.value.width) {
        x = currentGalleryImg.value.width
    }

    return x;
})

const galleryMouseY = computed(() => {
    if (!currentGalleryImg.value) return 0;

    let y = mouseY.value - currentGalleryImg.value.getBoundingClientRect().y;

    if (y < 0) {
        y = 0;
    } else if (y > currentGalleryImg.value.height) {
        y = currentGalleryImg.value.height
    }

    return y
})

function magnify() {
    if (!currentGalleryImg.value || !glass.value) return;

    const imgUrl = props.src.replace("'", "%27");
    glass.value.style.backgroundImage = "url('" + imgUrl + "')";
    glass.value.style.backgroundRepeat = "no-repeat";

    glass.value.addEventListener("mouseleave", shouldHideM);
    currentGalleryImg.value.addEventListener("mouseenter", shouldShowI);


    glass.value.style.display = 'none';

    function shouldShowI() { glass.value!.style.display = ''; }
    function shouldHideM() { glass.value!.style.display = 'none'; }
}

watch(props, (() => {
    magnify()
}))

</script>

<template>
    <div class="img-magnifier-container">
        <div ref="glass" class="img-magnifier-glass"
            :style='{ 
                backgroundSize: `${currentGalleryImgWidth * glassZoom}px ${currentGalleryImgHeight * glassZoom}px`,
                backgroundPosition: `-${((galleryMouseX * glassZoom) - glassWidth + 3)}px -${((galleryMouseY * glassZoom) - glassHeight + 3)}px`,
                left: `${galleryMouseX - (glassWidth)}px`,
                top: `${galleryMouseY - (glassWidth)}px` 
            }'
        ></div>

        <img ref="currentGalleryImg" class="display-image" :src="props.src" fetchpriority="high" />
    </div>
</template>
