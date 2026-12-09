/* ========================================
   SECTION 01 : 전체 페이지 자동 전환
======================================== */

let sections = document.querySelectorAll('.page-section');
const cover = document.querySelector('.cover-section');

const whiteTitle = document.querySelector('.intro__title-line--white');
const accentTitle = document.querySelector('.intro__title-line--accent');
const definitionTitle = document.querySelector('.definition__title');
const description = document.querySelector('.definition__description');

let isAnimating = false;
let lastWheelTime = 0;


/* 표지 텍스트 움직임 설정 */

const coverElements = [
  [whiteTitle, -400],
  [accentTitle, 400],
  [definitionTitle, -300],
  [description, 300]
];


/* 현재 페이지 확인 */

function getCurrentSection() {

  let currentIndex = 0;
  let minDistance = Infinity;

  sections.forEach((section, index) => {

    const distance = Math.abs(
      section.getBoundingClientRect().top
    );

    if (distance < minDistance) {
      minDistance = distance;
      currentIndex = index;
    }

  });

  return currentIndex;

}


/* 표지 텍스트 흩어지는 효과 */

function hideCover() {

  coverElements.forEach(([element, distance]) => {

    if (!element) return;

    element.style.transition =
      'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.8s ease';

    element.style.transform =
      `translate3d(${distance}px, 0, 0)`;

    element.style.opacity = '0';

  });

}


/* 표지 텍스트 복구 */

function showCover() {

  coverElements.forEach(([element]) => {

    if (!element) return;

    element.style.transition =
      'transform 0.6s ease, opacity 0.6s ease';

    element.style.transform =
      'translate3d(0, 0, 0)';

    element.style.opacity = '1';

  });

}


/* 전체 페이지 스크롤 이동 */

window.addEventListener('wheel', function (event) {

  if (event.ctrlKey) return;

  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

  if (event.deltaY === 0) return;

  const now = performance.now();
  const wheelInterval = now - lastWheelTime;

  lastWheelTime = now;

  event.preventDefault();

  if (isAnimating || wheelInterval < 180) return;


  const currentIndex = getCurrentSection();

  const direction = event.deltaY > 0 ? 1 : -1;

  const nextIndex = currentIndex + direction;


  /* 첫 페이지와 마지막 페이지 범위 제한 */

  if (nextIndex < 0 || nextIndex >= sections.length) {
    return;
  }


  /* 이동 중 스크롤 잠금 */

  isAnimating = true;


  /* 첫 페이지에서 내려갈 때 */

  if (sections[currentIndex] === cover && direction === 1) {
    hideCover();
  }


  /* 첫 페이지로 돌아갈 때 */

  if (sections[nextIndex] === cover) {
    showCover();
  }


  /* 다음 또는 이전 페이지로 이동 */

  sections[nextIndex].scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });


  /* 스크롤 잠금 해제 */

  setTimeout(() => {

    isAnimating = false;

  }, 1400);

}, { passive: false });


/* 표지로 돌아왔을 때 텍스트 복구 */

window.addEventListener('scroll', function () {

  if (isAnimating || !cover) return;

  const coverTop = cover.getBoundingClientRect().top;

  if (Math.abs(coverTop) < 10) {
    showCover();
  }

}, { passive: true });



/* ========================================
   SECTION 02 : 굿즈 이미지 등장 인터렉션
======================================== */

const mdItems = document.querySelectorAll(
  '.second-section .md-item'
);

const typesGrid = document.querySelector(
  '.second-section .types-grid'
);


/* 이미지 초기 상태 설정 */

mdItems.forEach((item, index) => {

  item.classList.add('md-reveal');

  item.style.setProperty(
    '--reveal-delay',
    `${index * 0.09}s`
  );

});


/* 두 번째 페이지 진입 감지 */

const mdObserver = new IntersectionObserver(
  (entries) => {

    entries.forEach((entry) => {

      if (entry.isIntersecting) {

        mdItems.forEach((item) => {
          item.classList.add('is-visible');
        });

      } else {

        mdItems.forEach((item) => {
          item.classList.remove('is-visible');
        });

      }

    });

  },
  {
    threshold: 0.2
  }
);

if (typesGrid) {
  mdObserver.observe(typesGrid);
}
/* ========================================
   SECTION 03 : 하단 문구 등장 인터렉션
======================================== */

const reasonDescription = document.querySelector(
  '.reason-description'
);

const reasonTexts = document.querySelectorAll(
  '.reason-reveal'
);

const reasonObserver = new IntersectionObserver(
  (entries) => {

    entries.forEach((entry) => {

      reasonTexts.forEach((text) => {
        text.classList.toggle(
          'is-visible',
          entry.isIntersecting
        );
      });

    });

  },
  {
    threshold: 0.3
  }
);

if (reasonDescription) {
  reasonObserver.observe(reasonDescription);
}
/* ========================================
   SECTION 04 : 막대그래프 등장 인터렉션
======================================== */

const analysisSection = document.querySelector(
  '.analysis-section'
);

const chartBody = document.querySelector(
  '.analysis-section .chart-body'
);

const chartObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      analysisSection.classList.toggle(
        'is-chart-visible',
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5
      );
    });
  },
  {
    threshold: 0.5
  }
);

if (analysisSection && chartBody) {
  chartObserver.observe(chartBody);
}
/* ========================================
   SECTION 05 : 비교 문구 등장 인터렉션
======================================== */

const comparisonSection = document.querySelector(
  '.comparison-section'
);

const comparisonGrid = document.querySelector(
  '.comparison-section .comparison-grid'
);

const comparisonLists = document.querySelectorAll(
  '.comparison-section .comparison-list'
);

/* 문장별 등장 시간 설정 */
comparisonLists.forEach((list) => {
  list.querySelectorAll('li').forEach((item, index) => {
    item.style.setProperty(
      '--comparison-delay',
      `${0.2 + index * 0.25}s`
    );
  });
});

/* 스크롤 진입 감지 */
const comparisonObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      comparisonSection.classList.toggle(
        'is-comparison-visible',
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5
      );
    });
  },
  {
    threshold: 0.5
  }
);

if (comparisonSection && comparisonGrid) {
  comparisonObserver.observe(comparisonGrid);
}
/* ========================================
   SECTION 06 : 원형 그래픽 등장 인터렉션
======================================== */

const behaviorSection = document.querySelector(
  '.behavior-section'
);

const behaviorChart = document.querySelector(
  '.behavior-chart'
);

const behaviorBubbles = document.querySelectorAll(
  '.behavior-section .behavior-bubble'
);

/* 원형 그래픽별 등장 시간 설정 */
behaviorBubbles.forEach((bubble, index) => {
  bubble.style.setProperty(
    '--bubble-delay',
    `${0.2 + index * 0.35}s`
  );
});

/* 스크롤 진입 감지 */
const behaviorObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      behaviorSection.classList.toggle(
        'is-behavior-visible',
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5
      );
    });
  },
  {
    threshold: 0.5
  }
);

if (behaviorSection && behaviorChart) {
  behaviorObserver.observe(behaviorChart);
}
/* ========================================
   SECTION 08~10 : 기획사별 MD 등장 인터렉션
======================================== */

const agencySections = document.querySelectorAll(
  '.agency-md-section'
);

const agencyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {

      entry.target.classList.toggle(
        'is-agency-visible',
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5
      );

    });
  },
  {
    threshold: 0.5
  }
);

/* 각 기획사별 등장 효과 설정 */
agencySections.forEach((section) => {

  const items = section.querySelectorAll(
    '.agency-md-item'
  );

  items.forEach((item, index) => {
    item.style.setProperty(
      '--agency-delay',
      `${0.2 + index * 0.15}s`
    );
  });

  agencyObserver.observe(section);

});
/* ========================================
   SECTION 08~10 : 기획사 가로 슬라이드
======================================== */

const agencySlides = Array.from(
  document.querySelectorAll('.agency-md-section')
);

if (agencySlides.length === 3) {

  /* 가로 슬라이드 영역 생성 */

  const agencySlider = document.createElement('div');

  agencySlider.className =
    'page-section agency-slider';


  const agencyTrack = document.createElement('div');

  agencyTrack.className = 'agency-slider-track';


  /* 기존 기획사 페이지 앞에 슬라이드 삽입 */

  agencySlides[0].before(agencySlider);

  agencySlider.appendChild(agencyTrack);


  /* 세 기획사 페이지를 하나로 연결 */

  agencySlides.forEach((slide) => {

    slide.classList.remove('page-section');

    agencyTrack.appendChild(slide);

  });


  /* 현재 기획사 번호 */

  let currentAgency = 0;
  let agencyMoving = false;


  /* 기획사 이동 기능 */

  function moveAgency(index) {

    if (agencyMoving || isAnimating) return;

    if (index < 0 || index >= agencySlides.length) {
      return;
    }

    agencyMoving = true;

    currentAgency = index;

    agencyTrack.style.transform =
      `translateX(-${currentAgency * 100}%)`;

    setTimeout(() => {

      agencyMoving = false;

    }, 850);

  }


  /* 화살표 생성 기능 */

  function createAgencyArrow(slide, direction, index) {

    const arrow = document.createElement('button');

    arrow.type = 'button';

    arrow.className =
      `agency-scroll-arrow agency-slider-arrow agency-slider-${direction}`;

    arrow.setAttribute(
      'aria-label',
      direction === 'prev'
        ? '이전 기획사'
        : '다음 기획사'
    );

    arrow.addEventListener('click', () => {

      moveAgency(index);

    });

   const title = slide.querySelector('.agency-md-title');

if (direction === 'prev') {
  title.prepend(arrow);
} else {
  title.appendChild(arrow);
}
const titleElement = slide.querySelector('.agency-md-title');

if (!titleElement.querySelector('.agency-title-text')) {
  const titleText = document.createElement('div');

  titleText.className = 'agency-title-text';

  while (titleElement.firstChild) {
    titleText.appendChild(titleElement.firstChild);
  }

  titleElement.appendChild(titleText);
}
  }


  /* SM : 오른쪽 화살표 */

  createAgencyArrow(agencySlides[0], 'next', 1);


  /* JYP : 왼쪽, 오른쪽 화살표 */

  createAgencyArrow(agencySlides[1], 'prev', 0);

  createAgencyArrow(agencySlides[1], 'next', 2);


  /* HYBE : 왼쪽 화살표 */

  createAgencyArrow(agencySlides[2], 'prev', 1);


  /* 세로 스크롤 페이지 목록 갱신 */

  sections = document.querySelectorAll('.page-section');


  /* 가로 이동 중 세로 스크롤 방지 */

  agencySlider.addEventListener('wheel', (event) => {

    if (agencyMoving && !event.ctrlKey) {

      event.preventDefault();

      event.stopPropagation();

    }

  }, { passive: false });

}
/* ========================================
   SECTION 11 : 소비자 가치 분석 등장 인터렉션
======================================== */

const valueContent = document.querySelector(
  '.value-content'
);

const valueGrid = document.querySelector(
  '.value-content .value-grid'
);

const valueBoxes = document.querySelectorAll(
  '.value-content .value-box'
);


/* 박스별 등장 시간 설정 */

valueBoxes.forEach((box, index) => {

  box.style.setProperty(
    '--value-delay',
    `${0.2 + index * 0.3}s`
  );

});


/* 스크롤 진입 감지 */

const valueObserver = new IntersectionObserver(
  (entries) => {

    entries.forEach((entry) => {

      valueContent.classList.toggle(
        'is-value-visible',
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5
      );

    });

  },
  {
    threshold: 0.5
  }
);

if (valueContent && valueGrid) {
  valueObserver.observe(valueGrid);
}
/* ========================================
   SECTION 12 : 소비자가 원하는 MD의 조건
======================================== */

const conditionSection = document.querySelector(
  '.condition-section'
);

const conditionGrid = document.querySelector(
  '.condition-section .condition-grid'
);


/* 스크롤 진입 감지 */

const conditionObserver = new IntersectionObserver(
  (entries) => {

    entries.forEach((entry) => {

      conditionSection.classList.toggle(
        'is-condition-visible',
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5
      );

    });

  },
  {
    threshold: 0.5
  }
);

if (conditionSection && conditionGrid) {
  conditionObserver.observe(conditionGrid);
}