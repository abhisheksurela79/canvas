const swiper = new Swiper(".testimonials-carousel", {
    pagination: {
      el: ".swiper-pagination",
    },
    autoplay: {
      delay: 2500,
      disableOnInteraction: false,
    },
    on: {
      slideChange: function() {
          const currentIndex = swiper.activeIndex;
          const targetElement = document.querySelector(".testimonials-aside");
          const randomHeight = Math.floor(Math.random() * (500 - 400 + 1)) + 400;
          targetElement.style.height = randomHeight + "px";
      },
    },
  });