<script setup lang="ts">
import { RouterLink } from 'vue-router'


</script>

<template>
  <header>
    <div class="row">
      <nav>
        <span class="brand-header">Dummy Emporium</span>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/products">Products</RouterLink>
      </nav>
      <div class="right">
        <RouterLink to="/cart"><img class="shopping-cart-img" src="https://cdn-icons-png.flaticon.com/512/1124/1124199.png"></RouterLink>
      </div>
    </div>
  </header>
  <div class="main-content">

    <main>
      <RouterView />
    </main>
  </div>
  <footer>
    <p class="center">&#169; 2026 Dummy Emporium</p>
    <a href="https://tomponton.co.uk/" class="link center">Made by Tom Ponton</a>
  </footer>
</template>
