<script lang="ts">
	import EbookSection from '#lib/components/home/EbookSection.svelte';
	import Navbar from '#lib/components/layout/Navbar.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
</script>

<a class="skip" href="#main">Skip to content</a>
<Navbar />
<main id="main">
	<h1 class="container">Free trading eBook preview</h1>
	<EbookSection />
</main>
<Footer />

<style>
	h1 {
		padding-block: clamp(2rem, 6vw, 5rem);
	}
</style>
