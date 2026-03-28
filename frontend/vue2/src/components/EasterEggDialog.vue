<template>
  <el-dialog
    :visible.sync="visible"
    width="90%"
    top="10vh"
    custom-class="easter-egg-dialog"
    :close-on-click-modal="false"
    @close="handleClose"
    @open="handleOpen"
  >
    <div class="easter-egg-content">
      <div class="easter-egg-title">
        <i class="el-icon-star-on"></i>
        <span>糖宝</span>
        <i class="el-icon-star-on"></i>
      </div>

      <div class="easter-egg-carousel">
        <el-carousel
          :interval="3000"
          arrow="hover"
          indicator-position="outside"
          height="280px"
        >
          <el-carousel-item v-for="(image, index) in images" :key="index">
            <div class="carousel-image-wrapper">
              <img
                :src="image"
                :alt="`照片 ${index + 1}`"
                class="carousel-image"
              />
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>

      <div class="easter-egg-card">
        <p>这个小小的彩蛋，是我为你准备的惊喜。</p>
        <p>希望每次你看到它，都能感受到我对你满满的爱意。</p>
      </div>
      <div class="easter-egg-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <p class="easter-egg-footer">永远爱你的 ❤️ 陈浩南</p>
    </div>
  </el-dialog>
</template>

<script>
import image1 from "@/assets/微信图片_20260306000548_86_1747.jpg";
import image2 from "@/assets/微信图片_20260306000549_87_1747.jpg";
import image3 from "@/assets/微信图片_20260306000550_88_1747.jpg";
import image4 from "@/assets/微信图片_20260306000553_91_1747.jpg";

export default {
  name: "EasterEggDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      images: [image1, image2, image3, image4],
    };
  },
  watch: {
    visible(newVal) {
      if (!newVal) {
        this.$emit("update:visible", false);
      }
    },
  },
  methods: {
    handleClose() {
      this.$emit("update:visible", false);
    },
    handleOpen() {
      console.log("Easter egg dialog opened");
    },
  },
};
</script>

<style>
.easter-egg-dialog {
  background: rgba(12, 0, 18, 0.95) !important;
  border: 1px solid rgba(236, 72, 153, 0.35) !important;
  border-radius: 18px !important;
  box-shadow: 0 0 40px rgba(236, 72, 153, 0.25);
  max-width: 640px;
  margin: 0 auto;
}

.easter-egg-dialog .el-dialog__header {
  border-bottom: none;
  padding: 0;
}

.easter-egg-dialog .el-dialog__headerbtn {
  top: 12px;
  right: 12px;
}

.easter-egg-dialog .el-dialog__headerbtn .el-dialog__close {
  color: rgba(255, 255, 255, 0.7);
}

.easter-egg-dialog .el-dialog__headerbtn .el-dialog__close:hover {
  color: #f472b6;
}

.easter-egg-dialog .el-dialog__body {
  padding: 28px 30px 32px;
}

.easter-egg-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
}

.easter-egg-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  color: #f9a8d4;
  letter-spacing: 2px;
}

.easter-egg-title i {
  color: #f472b6;
  animation: pulse 1.5s ease-in-out infinite;
}

.easter-egg-card {
  background: linear-gradient(
    135deg,
    rgba(236, 72, 153, 0.12),
    rgba(168, 85, 247, 0.2)
  );
  border: 1px solid rgba(236, 72, 153, 0.35);
  border-radius: 14px;
  padding: 20px 22px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.8;
}

.easter-egg-dots {
  display: flex;
  gap: 8px;
}

.easter-egg-dots span {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: rgba(236, 72, 153, 0.8);
  animation: bounce 1.2s ease-in-out infinite;
}

.easter-egg-dots span:nth-child(2) {
  animation-delay: 0.15s;
  background: rgba(168, 85, 247, 0.8);
}

.easter-egg-dots span:nth-child(3) {
  animation-delay: 0.3s;
  background: rgba(244, 114, 182, 0.9);
}

.easter-egg-footer {
  color: rgba(249, 168, 212, 0.8);
  font-size: 13px;
  margin: 0;
}

.easter-egg-carousel {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(236, 72, 153, 0.2);
}

.easter-egg-carousel .el-carousel {
  border-radius: 12px;
}

.easter-egg-carousel .el-carousel__indicators--outside {
  bottom: 8px;
}

.easter-egg-carousel .el-carousel__indicator--horizontal .el-carousel__button {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: rgba(236, 72, 153, 0.4);
}

.easter-egg-carousel
  .el-carousel__indicator--horizontal.is-active
  .el-carousel__button {
  background-color: #f472b6;
}

.easter-egg-carousel .el-carousel__arrow {
  background-color: rgba(236, 72, 153, 0.6);
  color: #fff;
}

.easter-egg-carousel .el-carousel__arrow:hover {
  background-color: rgba(236, 72, 153, 0.8);
}

.carousel-image-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(
    135deg,
    rgba(236, 72, 153, 0.08),
    rgba(168, 85, 247, 0.12)
  );
}

.carousel-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
}

/* 平板适配 */
@media screen and (max-width: 768px) {
  .easter-egg-dialog {
    max-width: 90%;
    border-radius: 16px !important;
  }

  .easter-egg-dialog .el-dialog__body {
    padding: 24px 20px 28px;
  }

  .easter-egg-title {
    font-size: 20px;
    gap: 8px;
    letter-spacing: 1.5px;
  }

  .easter-egg-carousel {
    max-width: 360px;
  }

  .easter-egg-carousel .el-carousel {
    height: 240px !important;
  }

  .easter-egg-card {
    padding: 18px 20px;
    border-radius: 12px;
    line-height: 1.7;
  }

  .easter-egg-card p {
    margin: 8px 0;
  }
}

/* 移动端适配 */
@media screen and (max-width: 480px) {
  .easter-egg-dialog {
    max-width: 95%;
    border-radius: 14px !important;
    margin: 0 auto;
  }

  .easter-egg-dialog .el-dialog__headerbtn {
    top: 10px;
    right: 10px;
  }

  .easter-egg-dialog .el-dialog__headerbtn .el-dialog__close {
    font-size: 18px;
  }

  .easter-egg-dialog .el-dialog__body {
    padding: 20px 16px 24px;
  }

  .easter-egg-content {
    gap: 14px;
  }

  .easter-egg-title {
    font-size: 18px;
    gap: 6px;
    letter-spacing: 1px;
  }

  .easter-egg-title i {
    font-size: 16px;
  }

  .easter-egg-carousel {
    max-width: 100%;
    border-radius: 10px;
  }

  .easter-egg-carousel .el-carousel {
    height: 200px !important;
  }

  .easter-egg-carousel .el-carousel__arrow {
    width: 28px;
    height: 28px;
    font-size: 12px;
  }

  .easter-egg-card {
    padding: 16px 18px;
    border-radius: 10px;
    line-height: 1.6;
    font-size: 14px;
  }

  .easter-egg-card p {
    margin: 6px 0;
  }

  .easter-egg-dots {
    gap: 6px;
  }

  .easter-egg-dots span {
    width: 6px;
    height: 6px;
  }

  .easter-egg-footer {
    font-size: 12px;
  }
}

/* 小屏手机适配 */
@media screen and (max-width: 360px) {
  .easter-egg-dialog {
    max-width: 96%;
    top: 8vh !important;
  }

  .easter-egg-dialog .el-dialog__body {
    padding: 18px 14px 22px;
  }

  .easter-egg-content {
    gap: 12px;
  }

  .easter-egg-title {
    font-size: 16px;
    letter-spacing: 0.5px;
  }

  .easter-egg-carousel .el-carousel {
    height: 180px !important;
  }

  .easter-egg-carousel .el-carousel__arrow {
    width: 24px;
    height: 24px;
    font-size: 10px;
  }

  .easter-egg-card {
    padding: 14px 16px;
    font-size: 13px;
    line-height: 1.5;
  }

  .easter-egg-card p {
    margin: 5px 0;
  }

  .easter-egg-footer {
    font-size: 11px;
  }
}

/* 横屏模式优化 */
@media screen and (max-width: 768px) and (orientation: landscape) {
  .easter-egg-dialog {
    top: 5vh !important;
    max-height: 80vh;
  }

  .easter-egg-dialog .el-dialog__body {
    padding: 16px 20px 20px;
    max-height: 70vh;
    overflow-y: auto;
  }

  .easter-egg-content {
    gap: 10px;
  }

  .easter-egg-carousel .el-carousel {
    height: 180px !important;
  }

  .easter-egg-card {
    padding: 14px 18px;
  }
}

/* 动画定义 */
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
  }
}

@keyframes bounce {
  0%,
  80%,
  100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-8px);
  }
}
</style>
