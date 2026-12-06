<!-- Page mise de côté : le « - » devant le nom du fichier la fait ignorer par Nuxt (pas de /a-propos).
     Pour la remettre : renommer en a-propos.vue et la rajouter au menu (components/SiteMenu.vue). -->
<script setup lang="ts">
// TODO : contenu à venir (présentation du studio, façon de travailler…)
useSeoMeta({
  title: 'À propos — Sepia',
  description: 'Sepia, agence de design & web.',
})
</script>

<template>
  <section class="page">
    <TitrePage>À propos</TitrePage>
  </section>
</template>

<style scoped>
/* En attendant le contenu : un peu de hauteur avant le footer */
.page {
  min-height: 60svh;
}
</style>
