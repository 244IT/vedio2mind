<template>
  <div class="media-card">
    <video v-if="type === 'video'" :src="src" controls class="video-player"></video>
    <div v-else class="audio-player">
      <audio :src="src" controls></audio>
      <div class="audio-visual">
        <div class="bar" v-for="n in 7" :key="n" :style="{animationDelay: `${(n - 1) * 150}ms`}"></div>
      </div>
      <p>音频播放中...</p>
    </div>
  </div>
</template>

<script>
export default {
  name: "MediaPlayer",
  props: {
    src: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
  },
  watch: {
    src() {
      this.$nextTick(() => {
        const media = this.$el.querySelector(this.type === "video" ? "video" : "audio")
        if (media) {
          media.load()
        }
      })
    },
  },
}
</script>
