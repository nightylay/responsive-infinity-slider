const slider = document.querySelector('[data-slider]');
const sliderWrapper = document.querySelector('[data-slider-wrapper]');
const buttonSliderPrev = slider.querySelector('[data-slider-button-prev]');
const buttonSliderNext = slider.querySelector('[data-slider-button-next]');
const slides = sliderWrapper.querySelectorAll('[data-slider-slide]');
const sliderPagination = slider.querySelector('[data-slider-pagination]')

const stateClasses = {
  hasTransition: 'has-transition',
  isActive: 'is-active'
}

let indexSlide = 0
const getSlideWidth = () => slides[0].offsetWidth
let offsetXSlider = -getSlideWidth()

const initSlider = () => {
  offsetXSlider = -getSlideWidth() * (indexSlide + 1)
  sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
  sliderWrapper.classList.remove(stateClasses.hasTransition)
}

const setIndexSlides = () => {
  slides.forEach((slide, index) => {
    slide.dataset.indexSlide = index
  })
}

const cloneFirstAndLastSlides = () => {
  const firstSlideClone = slides[0].cloneNode(true)
  const lastSlideClone = slides[slides.length - 1].cloneNode(true)

  sliderWrapper.prepend(lastSlideClone)
  sliderWrapper.append(firstSlideClone)
}

const goToNextSlide = () => {
  indexSlide++
  offsetXSlider -= getSlideWidth()
  sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`

  checkClassTransition()

  if (indexSlide >= slides.length) {
    buttonSliderNext.disabled = true
  }
  buttonSliderPrev.disabled = false

  refreshPagination()

  sliderWrapper.addEventListener('transitionend', () => {
    if (indexSlide >= slides.length) {
      sliderWrapper.classList.remove('has-transition')
      indexSlide = 0
      offsetXSlider = -getSlideWidth()
      sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
      buttonSliderNext.disabled = false
    }
  }, { once: true })
}

const goToPrevSlide = () => {
  indexSlide--
  offsetXSlider += getSlideWidth()
  sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`

  checkClassTransition()

  if (indexSlide < 0) {
    buttonSliderPrev.disabled = true
  }
  buttonSliderNext.disabled = false

  refreshPagination()

  sliderWrapper.addEventListener('transitionend', () => {
    if (indexSlide < 0) {
      sliderWrapper.classList.remove('has-transition')
      indexSlide = slides.length - 1
      offsetXSlider = -getSlideWidth() * (indexSlide + 1)
      sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
      buttonSliderPrev.disabled = false
    }
  }, { once: true })
}

const getPaginationIndex = () => {
  if (indexSlide >= slides.length) {
    return 0
  }
  if (indexSlide < 0) {
    return slides.length - 1
  }
  return indexSlide
}

const refreshPagination = () => {
  const buttonsPagination = slider.querySelectorAll('.slider-pagination-button')
  let paginationIndex = getPaginationIndex()


  buttonsPagination.forEach((button, index) => {
    button.classList.remove(stateClasses.isActive)
    if (paginationIndex === index) {
      button.classList.add(stateClasses.isActive)
    }
  })
}

const createPagination = () => {
  const ulPagination = document.createElement('ul')
  ulPagination.classList.add('slider-pagination-list')

  for (let i = 0; i < slides.length; i++) {
    const liPagination = document.createElement('li')
    liPagination.classList.add('slider-pagination-item')
    const buttonPagination = document.createElement('button')
    buttonPagination.classList.add('slider-pagination-button')

    if (i === indexSlide) {
      buttonPagination.classList.add(stateClasses.isActive)
    }

    buttonPagination.addEventListener('click', () => {
      if (indexSlide === i) {
        return
      }

      indexSlide = i

      offsetXSlider = -getSlideWidth() * (i + 1)
      sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`

      checkClassTransition()
      refreshPagination()

    })

    liPagination.append(buttonPagination)
    ulPagination.append(liPagination)
  }

  sliderPagination.append(ulPagination)
}

const checkClassTransition = () => {
  if (!sliderWrapper.classList.contains('has-transition')) {
    sliderWrapper.classList.add(stateClasses.hasTransition)
  }
}

let startPosition = null
let currentOffset = null
let isAnimation = false

sliderWrapper.addEventListener('touchstart', (e) => {
  if (isAnimation) {
    e.preventDefault()
    return
  }
  checkClassTransition()
  startPosition = e.changedTouches[0].clientX
  currentOffset = offsetXSlider
})

sliderWrapper.addEventListener('touchmove', (e) => {
  if (isAnimation || startPosition === null) return

  sliderWrapper.classList.remove(stateClasses.hasTransition)
  let shiftX = e.changedTouches[0].clientX - startPosition
  currentOffset += shiftX
  sliderWrapper.style.transform = `translateX(${currentOffset}px)`
  startPosition = e.changedTouches[0].clientX
})

sliderWrapper.addEventListener('touchend', (e) => {
  if (startPosition === null) return

  sliderWrapper.classList.add(stateClasses.hasTransition)
  if (currentOffset < offsetXSlider - (getSlideWidth() / 2)) {
    isAnimation = true
    indexSlide++
    offsetXSlider -= getSlideWidth()
    sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
    refreshPagination()
    sliderWrapper.addEventListener('transitionend', () => {
      if (indexSlide >= slides.length) {
        sliderWrapper.classList.remove('has-transition')
        indexSlide = 0
        offsetXSlider = -getSlideWidth()
        sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
      }
      isAnimation = false
    }, { once: true })
  } else if (currentOffset > offsetXSlider + (getSlideWidth() / 2)) {
    isAnimation = true
    indexSlide--
    offsetXSlider += getSlideWidth()
    sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
    refreshPagination()
    sliderWrapper.addEventListener('transitionend', () => {
      if (indexSlide < 0) {
        sliderWrapper.classList.remove('has-transition')
        indexSlide = slides.length - 1
        offsetXSlider = -getSlideWidth() * (indexSlide + 1)
        sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
      }
      isAnimation = false
    }, { once: true })
  } else {
    isAnimation = true
    sliderWrapper.style.transform = `translateX(${offsetXSlider}px)`
    sliderWrapper.addEventListener('transitionend', () => {
      isAnimation = false
    }, { once: true })
  }
  startPosition = null
  currentOffset = null
})

buttonSliderNext.addEventListener('click', goToNextSlide)
buttonSliderPrev.addEventListener('click', goToPrevSlide)

initSlider()
createPagination()
setIndexSlides()
cloneFirstAndLastSlides()

window.addEventListener('resize', initSlider)