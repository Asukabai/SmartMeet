<template>
  <footer class="footer">
<!--    <p>&copy; {{ currentYear }} 晟思智能工作助手小程序 V1.0.1-开发版</p>-->
    <p>&copy; {{ currentYear }} 晟思视频会议 V1.0.4-稳定版</p>
  </footer>
</template>

<script>
export default {
  computed: {
    currentYear() {
      return new Date().getFullYear();
    }
  }
};
</script>

<style scoped>.footer {
  padding: -1px 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  width: 100%;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
}</style>
