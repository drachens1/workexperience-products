<script lang="ts" setup>
import Card from 'primevue/card';
import Button from 'primevue/button';
</script>

<template>
    <div class="outer-div">
        <div class="middle-div">
            <div class="inner">
                <Card class="max-w-sm w-full">
                    <template #title>OOPS!</template>
                    <template #subtitle>We can't seem to find the page you're looking for</template>
                    <template #footer>
                        <RouterLink :to="`/`"><Button severity="info" rounded>BACK TO HOME</Button></RouterLink>
                    </template>
                </Card>
            </div>
        </div>
    </div>
</template>
