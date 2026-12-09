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
   SECTION 02 : 3D MD 갤러리
======================================== */

(() => {

  const section = document.querySelector('.second-section');

  if (!section) return;

  const grid = section.querySelector('.types-grid');
  const items = [...grid.querySelectorAll('.md-item')];

  let currentMD = 0;
  let mdMoving = false;

  /* 하단 안내 문구 */

  const guide = document.createElement('p');

  guide.className = 'types-gallery-guide';

  guide.textContent =
    '스크롤하거나 이미지를 클릭하여 다양한 MD를 살펴보세요.';

  grid.before(guide);

  /* 현재 이미지 번호 */

  const count = document.createElement('p');

  count.className = 'types-gallery-count';

  grid.after(count);

  /* 이미지 배치 */

  function updateGallery() {

    items.forEach((item, index) => {

      const offset = index - currentMD;
      const distance = Math.abs(offset);

      const x = offset * 65;
      const rotation = offset === 0
        ? 0
        : offset > 0 ? -40 : 40;

      const scale = distance === 0
        ? 1.15
        : Math.max(0.45, 0.85 - distance * 0.1);

      item.style.transform = `
        translate(-50%, -50%)
        translateX(${x}%)
        rotateY(${rotation}deg)
        scale(${scale})
      `;

      item.style.zIndex = 20 - distance;

      item.style.opacity = distance > 3
        ? '0'
        : distance === 0
          ? '1'
          : String(1 - distance * 0.2);

      item.style.pointerEvents =
        distance > 3 ? 'none' : 'auto';

      item.classList.toggle(
        'is-active',
        offset === 0
      );

      item.tabIndex = distance > 3 ? -1 : 0;

    });

    count.textContent =
      `${String(currentMD + 1).padStart(2, '0')} / ${items.length}`;

  }

  /* 이미지 이동 */

  function moveMD(index) {

    if (isAnimating) return;

    if (index < 0 || index >= items.length) return;

    if (index === currentMD) return;

    mdMoving = true;

    currentMD = index;

    updateGallery();

    setTimeout(() => {
  mdMoving = false;
}, 500);

  }

  /* 이미지 클릭 */

  items.forEach((item, index) => {

    item.setAttribute('role', 'button');

    item.addEventListener('click', () => {

      moveMD(index);

    });

    item.addEventListener('keydown', event => {

      if (event.key === 'Enter' || event.key === ' ') {

        event.preventDefault();

        moveMD(index);

      }

    });

  });

  /* 세로 스크롤로 가로 이동 */

  section.addEventListener('wheel', event => {

    if (event.ctrlKey) return;

    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    if (event.deltaY === 0) return;

    const direction = event.deltaY > 0 ? 1 : -1;

    const nextMD = currentMD + direction;

    const now = performance.now();

    const wheelInterval = now - lastWheelTime;

    if (mdMoving || isAnimating || wheelInterval < 180) {

      lastWheelTime = now;

      event.preventDefault();
      event.stopPropagation();

      return;

    }

    if (nextMD >= 0 && nextMD < items.length) {

      lastWheelTime = now;

      event.preventDefault();
      event.stopPropagation();

      moveMD(nextMD);

    }

  }, { passive: false });

  updateGallery();

})();
/* ========================================
   SECTION 03 : 순차 등장 인터렉션
======================================== */

const reasonDescription = document.querySelector(
  '.reason-description'
);

const reasonGuide = document.querySelector(
  '.reason-guide'
);

const reasonOptions = document.querySelector(
  '.reason-options'
);

const reasonSection = reasonGuide.closest(
  '.page-section'
);

const reasonObserver = new IntersectionObserver(
  (entries) => {

    entries.forEach((entry) => {

      const visible = entry.isIntersecting;

      [reasonGuide, reasonOptions, reasonDescription]
        .forEach(element => {

          element.classList.toggle(
            'is-visible',
            visible
          );

        });

    });

  },
  {
    threshold: 0.5
  }
);

if (reasonSection) {
  reasonObserver.observe(reasonSection);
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
   SECTION 05 : 비교 문구 선택 인터렉션
======================================== */

const comparisonSection = document.querySelector(
  '.comparison-section'
);

const comparisonGrid = document.querySelector(
  '.comparison-section .comparison-grid'
);

const comparisonItems = document.querySelectorAll(
  '.comparison-section .comparison-item'
);

const comparisonGuide = document.querySelector(
  '.comparison-guide'
);

/* 문장별 등장 시간 설정 */

comparisonItems.forEach((item, index) => {

  item.style.setProperty(
    '--comparison-delay',
    `${0.2 + index * 0.15}s`
  );

  item.setAttribute('aria-pressed', 'false');

});

/* 초기 상태로 돌아가기 */

function resetComparison() {

  comparisonGrid.classList.remove('has-selection');

  comparisonItems.forEach(item => {

    item.classList.remove('is-active');

    item.setAttribute('aria-pressed', 'false');

  });

  comparisonGuide.textContent =
    '각 문장을 클릭하여 어떤 유형의 MD에 해당하는지 확인해 보세요.';

}

/* 문장 클릭 인터렉션 */

comparisonItems.forEach(item => {

  item.addEventListener('click', (event) => {

    event.stopPropagation();

    resetComparison();

    comparisonGrid.classList.add('has-selection');

    item.classList.add('is-active');

    item.setAttribute('aria-pressed', 'true');

    comparisonGuide.textContent =
      '빈 공간을 클릭하면 처음 화면으로 돌아갑니다.';

  });

});

/* 빈 공간 클릭 시 초기화 */

comparisonSection.addEventListener('click', (event) => {

  if (!event.target.closest('.comparison-item')) {

    resetComparison();

  }

});

/* ESC 키로 초기화 */

comparisonSection.addEventListener('keydown', (event) => {

  if (event.key === 'Escape') {

    resetComparison();

  }

});

/* 스크롤 진입 감지 */

const comparisonObserver = new IntersectionObserver(

  (entries) => {

    entries.forEach((entry) => {

      const visible =
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5;

      comparisonSection.classList.toggle(
        'is-comparison-visible',
        visible
      );

      if (!visible) {

        resetComparison();

      }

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
   SECTION 06 : 데이터 버블 인터랙션
======================================== */

(() => {

  const section = document.querySelector(
    '.behavior-section'
  );

  if (!section) return;

  const chart = section.querySelector(
    '.behavior-chart'
  );

  const bubbles = [
    ...section.querySelectorAll('.behavior-bubble')
  ];

  const subtitle = section.querySelector(
    '.behavior-subtitle'
  );

  const text = section.querySelector(
    '.behavior-text'
  );

  const guide = section.querySelector(
    '.behavior-guide'
  );

  const originalSubtitle = subtitle.innerHTML;
  const originalText = text.innerHTML;
  const originalGuide = guide.textContent;


  /* 항목별 분석 내용 */

  const behaviorData = {

    storage: {
      title: '가장 높은 응답 비율을 보인 보관, 87.6%',
      text: 'MD를 실제로 사용하는 것보다 보관하는 응답 비율이 높게 나타났습니다. 이는 MD의 소장 가치가 중요함을 시사합니다.'
    },

    use: {
      title: '일상에서 활용하는 MD, 65%',
      text: '응답자의 65%가 구매한 MD를 사용한다고 응답했습니다. MD의 기능적 활용 또한 중요한 구매 후 행동입니다.'
    },

    display: {
      title: '공간 속에 전시하는 MD, 39%',
      text: '응답자의 39%가 구매한 MD를 전시한다고 응답했습니다. MD는 감상하거나 공간을 꾸미는 대상으로도 활용될 수 있습니다.'
    },

    resale: {
      title: '가장 낮은 응답 비율을 보인 재판매, 9%',
      text: '재판매는 네 가지 구매 후 행동 중 가장 낮은 응답 비율을 보였습니다.'
    }

  };


  /* 초기 상태로 돌아가기 */

  function resetBehavior() {

    chart.classList.remove('has-selection');

    bubbles.forEach(bubble => {

      bubble.classList.remove('is-active');

      bubble.setAttribute(
        'aria-pressed',
        'false'
      );

    });

    subtitle.innerHTML = originalSubtitle;
    text.innerHTML = originalText;
    guide.textContent = originalGuide;

  }


  /* 원형 그래픽별 등장 시간 및 클릭 */

  bubbles.forEach((bubble, index) => {

    bubble.style.setProperty(
      '--bubble-delay',
      `${0.2 + index * 0.35}s`
    );

    bubble.addEventListener('click', event => {

      event.stopPropagation();

      const wasActive =
        bubble.classList.contains('is-active');

      resetBehavior();

      if (wasActive) return;

      const data =
        behaviorData[bubble.dataset.behavior];

      chart.classList.add('has-selection');

      bubble.classList.add('is-active');

      bubble.setAttribute(
        'aria-pressed',
        'true'
      );

      subtitle.textContent = data.title;
      text.textContent = data.text;
      const description = section.querySelector(
  '.behavior-description'
);

description.classList.remove('is-changing');

void description.offsetWidth;

description.classList.add('is-changing');

      guide.textContent =
        '빈 공간을 클릭하면 처음 화면으로 돌아갑니다.';

    });

  });


  /* 빈 공간 클릭 */

  section.addEventListener('click', event => {

    if (!event.target.closest('.behavior-bubble')) {

      resetBehavior();

    }

  });


  /* ESC 키 초기화 */

  section.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

      resetBehavior();

    }

  });


  /* 스크롤 진입 감지 */

  const observer = new IntersectionObserver(

    entries => {

      entries.forEach(entry => {

        const visible =
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.5;

        section.classList.toggle(
          'is-behavior-visible',
          visible
        );

        if (!visible) {

          resetBehavior();

        }

      });

    },

    {
      threshold: 0.5
    }

  );

  observer.observe(chart);

})();
/* ========================================
   SECTION 08~10 : 기획사별 MD 등장 인터렉션
======================================== */

/* ========================================
   SECTION 07 : 기획사 소개 인터랙션
======================================== */

const agencyIntroSection = document.querySelector(
  '.agency-intro-section'
);

const agencyIntroObserver = new IntersectionObserver(
  entries => {

    entries.forEach(entry => {

      agencyIntroSection.classList.toggle(
        'is-agency-intro-visible',
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5
      );

    });

  },
  { threshold: 0.5 }
);

if (agencyIntroSection) {
  agencyIntroObserver.observe(agencyIntroSection);
}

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


/* 스크롤로 기획사 가로 이동 */

agencySlider.addEventListener('wheel', (event) => {

  if (event.ctrlKey) return;

  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

  if (event.deltaY === 0) return;

  const direction = event.deltaY > 0 ? 1 : -1;
  const nextAgency = currentAgency + direction;

  const now = performance.now();
  const wheelInterval = now - lastWheelTime;

  if (agencyMoving || isAnimating || wheelInterval < 180) {

    lastWheelTime = now;

    event.preventDefault();
    event.stopPropagation();

    return;
  }

  if (nextAgency >= 0 && nextAgency < agencySlides.length) {

    lastWheelTime = now;

    event.preventDefault();
    event.stopPropagation();

    moveAgency(nextAgency);

  }

}, { passive: false });

}

/* ========================================
   SECTION 11 : 3D 카드 인터랙션
======================================== */

(() => {

  const content = document.querySelector('.value-content');

  if (!content) return;

  const grid = content.querySelector('.value-grid');
  const cards = [...grid.querySelectorAll('.value-box')];
  const section = content.closest('.page-section');

  /* 안내 문구 생성 */

  const guide = document.createElement('p');

  guide.className = 'value-stack-guide';

  guide.textContent =
    '각 카드를 클릭하여 상세 내용을 확인해 보세요.';

  grid.before(guide);

  /* 초기 상태로 돌아가기 */

  function resetCards() {

    grid.classList.remove('has-selection');

    cards.forEach(card => {

      card.classList.remove('is-active');
      card.setAttribute('aria-pressed', 'false');
      card.tabIndex = 0;

    });

    guide.textContent =
      '각 카드를 클릭하여 상세 내용을 확인해 보세요.';

  }

  /* 카드 선택 */

  cards.forEach(card => {

    card.setAttribute('role', 'button');
    card.setAttribute('aria-pressed', 'false');
    card.tabIndex = 0;

    function selectCard() {

      if (card.classList.contains('is-active')) {

        resetCards();
        return;

      }

      resetCards();

      grid.classList.add('has-selection');

      card.classList.add('is-active');
      card.setAttribute('aria-pressed', 'true');

      cards.forEach(other => {
        other.tabIndex = other === card ? 0 : -1;
      });

      guide.textContent =
        '빈 공간을 클릭하면 처음 화면으로 돌아갑니다.';

    }

    card.addEventListener('click', event => {

      event.stopPropagation();
      selectCard();

    });

    card.addEventListener('keydown', event => {

      if (event.key === 'Enter' || event.key === ' ') {

        event.preventDefault();
        selectCard();

      }

    });

  });

  /* 빈 공간 클릭 시 초기화 */

  section.addEventListener('click', event => {

    if (!event.target.closest('.value-box')) {

      resetCards();

    }

  });

  /* ESC 키로 초기화 */

  section.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

      resetCards();

    }

  });

  /* 페이지 진입 감지 */

  const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      const visible =
        entry.isIntersecting &&
        entry.intersectionRatio >= 0.5;

      content.classList.toggle(
        'is-value-visible',
        visible
      );

      if (!visible) resetCards();

    });

  }, { threshold: 0.5 });

  observer.observe(grid);

})();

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
/* ========================================
   SECTION 03~04 : 구매 이유 선택 인터렉션
======================================== */

const purchaseInputs = document.querySelectorAll(
  '.reason-options input'
);

const purchaseResultTitle = document.querySelector(
  '#reason-result-title'
);

const purchaseResultMessage = document.querySelector(
  '#reason-result-message'
);

const purchaseResultText = document.querySelector(
  '#reason-result-text'
);

const purchaseSelectionLabel = document.querySelector(
  '#reason-selection-label'
);

const purchaseDescription = document.querySelector(
  '.reason-description'
);

const purchaseData = {
  price: {
    name: '가격',
    message: '합리적인 가격도 MD를 선택하는 중요한 기준이 될 수 있죠.'
  },
  practicality: {
    name: '실용성',
    message: '일상에서도 함께할 수 있는 MD는 또 다른 매력이 있죠.'
  },
  quality: {
    name: '품질',
    message: '오래도록 만족할 수 있는 MD는 품질도 중요하죠.'
  },
  rarity: {
    name: '희소성',
    message: '특별한 순간을 담은 MD는 소장하는 것만으로도 의미가 있죠.'
  }
};

function updatePurchaseResult() {

  const selected = Array.from(purchaseInputs)
    .filter(input => input.checked)
    .map(input => input.value);

  const hasSelection = selected.length > 0;

  purchaseSelectionLabel.hidden = !hasSelection;
  purchaseResultMessage.hidden = !hasSelection;

  purchaseDescription.classList.toggle(
    'has-selection',
    hasSelection
  );

  if (!hasSelection) {

    purchaseResultTitle.textContent =
      '저마다 다른 매력과 선택의 기준을 가진 K-POP MD.';

    purchaseResultText.textContent =
      '다른 소비자들은 어떤 요소를 중요하게 생각할까요?';

    purchaseResultMessage.textContent = '';

  } else {

    purchaseResultTitle.textContent = selected
      .map(value => purchaseData[value].name)
      .join(' · ');

    purchaseResultMessage.textContent =
      selected.length === 1
        ? purchaseData[selected[0]].message
        : 'MD를 선택하는 데에는 다양한 이유와 가치가 담겨 있죠.';

    purchaseResultText.textContent =
      '다른 소비자들도 나와 비슷한 기준을 가지고 있을까요?';

  }

  /* 다음 페이지 그래프 강조 */

  document.querySelectorAll('.chart-bars .bar-group')
    .forEach(group => {

      const label = group.querySelector(
        '.bar-label'
      ).textContent.trim();

      const isSelected = selected.some(
        value => purchaseData[value].name === label
      );

      group.classList.toggle(
        'is-dimmed',
        hasSelection && !isSelected
      );

    });

}

purchaseInputs.forEach(input => {
  input.addEventListener('change', updatePurchaseResult);
});

updatePurchaseResult();
/* ========================================
   SECTION 12 : 원형 궤도 및 상세 설명
======================================== */

(() => {
  const grid = document.querySelector(".condition-grid");

  if (!grid) return;

  const boxes = [...grid.querySelectorAll(".condition-box")];

  // 중앙 원형 그래픽 생성

  const core = document.createElement("div");

  core.className = "condition-core";

  core.innerHTML = `
    GOOD
    <span>K-POP MD</span>
  `;

  // 원형 궤도 생성

  for (let i = 0; i < 3; i++) {
    const orbit = document.createElement("div");

    orbit.className = "condition-orbit";

    orbit.innerHTML = `
      <div class="condition-orbit-light"></div>
    `;

    orbit.setAttribute("aria-hidden", "true");

    grid.appendChild(orbit);
  }

  // 궤도별 크기 지정

  const orbitSizes = [
    "clamp(180px, 16vw, 270px)",
    "clamp(230px, 20vw, 330px)",
    "clamp(280px, 24vw, 390px)"
  ];

  grid.querySelectorAll(".condition-orbit")
    .forEach((orbit, index) => {
      orbit.style.setProperty(
        "--orbit-size",
        orbitSizes[index]
      );

      const light = orbit.querySelector(
        ".condition-orbit-light"
      );

      light.style.animationDuration =
        `${12 + index * 6}s`;

      light.style.animationDelay =
        `${index * -4}s`;
    });

  grid.appendChild(core);

  // 하단 상세 설명 영역 생성

  const detail = document.createElement("div");

  detail.className = "condition-detail";

  detail.setAttribute("aria-live", "polite");

  detail.innerHTML = `
    <h3 class="condition-detail-title">
      GOOD K-POP MD
    </h3>

    <p class="condition-detail-text">
      각 조건을 선택하여 상세 내용을 확인해 보세요.
    </p>
  `;

  const interaction = document.createElement("div");

interaction.className = "condition-interaction";

grid.before(interaction);

interaction.appendChild(grid);
interaction.appendChild(detail);

const guide = document.createElement("p");

guide.className = "condition-interaction-guide";

guide.textContent =
  "각 조건을 선택하여 상세 내용을 확인해 보세요.";

interaction.after(guide);

  const detailTitle = detail.querySelector(
    ".condition-detail-title"
  );

  const detailText = detail.querySelector(
    ".condition-detail-text"
  );

  // 기존 제목과 상세 설명 가져오기

  boxes.forEach((box) => {
    const title = box.querySelector(
      ".condition-box-title"
    );

    const text = box.querySelector(
      ".condition-box-text"
    );

    if (!title || !text) return;

    box.setAttribute("tabindex", "0");
    box.setAttribute("role", "button");
    box.setAttribute("aria-pressed", "false");

    function showDetail() {
      boxes.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });

      box.classList.add("is-active");
      box.setAttribute("aria-pressed", "true");

      detailTitle.textContent = title.textContent;

      detailText.innerHTML = text.innerHTML;
      interaction.classList.add("is-selected");

guide.textContent =
  "빈 공간을 클릭하면 처음 화면으로 돌아갑니다.";
    }

    box.addEventListener("click", showDetail);

    box.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showDetail();
      }
    });
  });

  const section = grid.closest(".condition-section");

  function resetCondition() {
    interaction.classList.remove("is-selected");

    boxes.forEach((box) => {
      box.classList.remove("is-active");
      box.setAttribute("aria-pressed", "false");
    });

    guide.textContent =
      "각 조건을 선택하여 상세 내용을 확인해 보세요.";
  }

  section.addEventListener("click", (event) => {
    if (
      !event.target.closest(".condition-box") &&
      !event.target.closest(".condition-detail")
    ) {
      resetCondition();
    }
  });

  section.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      resetCondition();
    }
  });

})();
/* SECTION 03 : 질문과 선택지 연결선 */

(() => {
  const section = document.querySelector(".reason-section");

  if (!section) return;

  const content = section.querySelector(".reason-content");
  const title = section.querySelector(".reason-title");
  const options = [...section.querySelectorAll(".reason-option")];

  if (!content || !title || !options.length) return;

  const ns = "http://www.w3.org/2000/svg";

  const svg = document.createElementNS(ns, "svg");
  svg.classList.add("reason-connections");
  svg.setAttribute("aria-hidden", "true");

  content.prepend(svg);

  function drawConnections() {
    svg.replaceChildren();

    const area = content.getBoundingClientRect();
    const titleRect = title.getBoundingClientRect();

    svg.setAttribute(
      "viewBox",
      `0 0 ${area.width} ${area.height}`
    );

    /* 연결선 시작 위치 */

    const startX = titleRect.left - area.left
      + titleRect.width * 0.76;

    const startY = titleRect.top - area.top
      + titleRect.height * 0.5;

    options.forEach((option, index) => {
      const button = option.querySelector("span");
      const input = option.querySelector("input");

      if (!button || !input) return;

      const rect = button.getBoundingClientRect();

      /* 연결선 끝 위치 */

      const endX = rect.left - area.left + rect.width / 2;
      const endY = rect.top - area.top
        + rect.height / 2;

      const distance = endX - startX;

      /* 부드러운 곡선 */

      const d = `
        M ${startX} ${startY}
        C ${startX + distance * 0.55} ${startY},
          ${endX - distance * 0.4} ${endY},
          ${endX} ${endY}
      `;

      const path = document.createElementNS(ns, "path");

      path.setAttribute("d", d);
      path.classList.add("reason-connection");

      path.classList.toggle("is-active", input.checked);

      svg.appendChild(path);

      /* 연결선을 따라 움직이는 빛 */

      const light = document.createElementNS(ns, "circle");

      light.setAttribute("r", "3.5");
      light.classList.add("reason-light");

      const motion = document.createElementNS(
        ns,
        "animateMotion"
      );

      motion.setAttribute("path", d);
      motion.setAttribute("dur", `${4 + index * 0.8}s`);
      motion.setAttribute("begin", `${index * 0.6}s`);
      motion.setAttribute("repeatCount", "indefinite");

      light.appendChild(motion);
      svg.appendChild(light);
    });
  }

  /* 버튼 선택 시 연결선 강조 */

  options.forEach((option, index) => {
    const input = option.querySelector("input");

    if (!input) return;

    input.addEventListener("change", () => {
      const paths = svg.querySelectorAll(".reason-connection");

      paths[index]?.classList.toggle(
        "is-active",
        input.checked
      );
    });
  });

  /* 버튼 등장 완료 후 연결선 등장 */

let connectionTimer;

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {

    clearTimeout(connectionTimer);

    if (entry.isIntersecting) {

      connectionTimer = setTimeout(() => {
        drawConnections();
        svg.classList.add("is-visible");
      }, 1400);

    } else {
      svg.classList.remove("is-visible");
    }

  });
}, { threshold: 0.5 });

observer.observe(section);

  /* 화면 크기가 바뀌면 연결선 위치 재계산 */

  window.addEventListener("resize", drawConnections);

  document.fonts.ready.then(drawConnections);

  drawConnections();
})();
/* ========================================
   SECTION 04 : 그래프 선택 인터랙션
======================================== */

(() => {

  const section = document.querySelector('.analysis-section');

  if (!section) return;

  const chart = section.querySelector('.chart-bars');

  const legends = [
    ...section.querySelectorAll('.legend-item')
  ];

  const groups = [
    ...section.querySelectorAll('.bar-group')
  ];

  const bars = [
    ...section.querySelectorAll('.bar')
  ];

  const title = section.querySelector(
    '.analysis-summary__title'
  );

  const text = section.querySelector(
    '.analysis-summary__text'
  );

  const guide = section.querySelector('.analysis-guide');

  const originalTitle = title.innerHTML;
  const originalText = text.innerHTML;
  const originalGuide = guide.textContent;

  let selectedGroup = null;
  let selectedFactor = null;

  /* 항목별 분석 내용 */

  const factorData = {

    '가격': {
      title: '소액 구매자가 상대적으로 중요하게 여기는 가격',
      text: '가격에 대한 중요도는 소액 구매자에게서 가장 높게 나타나며, 구매 금액이 높은 집단에서는 상대적으로 낮게 나타납니다.'
    },

    '품질': {
      title: '모든 구매 집단에서 높은 평가를 받은 품질',
      text: '구매 금액과 관계없이 모든 집단에서 품질의 중요도가 높게 나타납니다.'
    },

    '실용성': {
      title: '소액 구매자가 상대적으로 중요하게 여기는 실용성',
      text: '실용성은 고액 구매자보다 소액 구매자에게서 상대적으로 높은 평가를 받았습니다.'
    },

    '희소성': {
      title: '구매 금액이 높을수록 중요하게 평가되는 희소성',
      text: '희소성은 소액 구매자보다 중간 및 고액 구매자에게서 높은 평가를 받았습니다.'
    }

  };

  /* 구매 집단별 분석 내용 */

  const groupData = {

    low: {
      name: '소액 구매자',
      title: '소액 구매자의 MD 선택 기준',
      text: '품질을 가장 중요하게 평가하며, 다른 구매 집단보다 가격과 실용성에 높은 중요도를 보입니다.'
    },

    middle: {
      name: '중간 구매자',
      title: '중간 구매자의 MD 선택 기준',
      text: '품질에 높은 중요도를 보이며, 희소성도 상대적으로 중요하게 평가합니다.'
    },

    high: {
      name: '고액 구매자',
      title: '고액 구매자의 MD 선택 기준',
      text: '품질과 희소성에 높은 중요도를 보이며, 가격과 실용성은 상대적으로 낮게 평가합니다.'
    }

  };

  /* 선택 상태 갱신 */

  function updateChart() {

    legends.forEach(legend => {

      const active =
        legend.dataset.group === selectedGroup;

      legend.classList.toggle('is-active', active);

      legend.classList.toggle(
        'is-muted',
        selectedGroup !== null && !active
      );

      legend.setAttribute(
        'aria-pressed',
        String(active)
      );

    });

    bars.forEach(bar => {

      bar.classList.toggle(
        'is-group-muted',
        selectedGroup !== null &&
        !bar.classList.contains(selectedGroup)
      );

    });

    chart.classList.toggle(
      'has-factor-selection',
      selectedFactor !== null
    );

    groups.forEach(group => {

      const name = group.querySelector(
        '.bar-label'
      ).textContent.trim();

      const active = name === selectedFactor;

      group.classList.toggle(
        'is-factor-active',
        active
      );

      group.classList.toggle(
        'is-factor-muted',
        selectedFactor !== null && !active
      );

      group.setAttribute(
        'aria-pressed',
        String(active)
      );

    });

    /* 구매 집단과 항목을 동시에 선택한 경우 */

    if (selectedFactor && selectedGroup) {

      const group = groups.find(item =>
        item.querySelector('.bar-label')
          .textContent.trim() === selectedFactor
      );

      const bar = group.querySelector(
        '.bar.' + selectedGroup
      );

      const value = bar.style.getPropertyValue(
        '--value'
      ).trim();

      title.textContent =
        groupData[selectedGroup].name +
        '의 ' + selectedFactor + ' 중요도';

      text.textContent =
        '5점 척도 평균 약 ' + value + '점. ' +
        factorData[selectedFactor].text;

    } else if (selectedFactor) {

      title.textContent =
        factorData[selectedFactor].title;

      text.textContent =
        factorData[selectedFactor].text;

    } else if (selectedGroup) {

      title.textContent =
        groupData[selectedGroup].title;

      text.textContent =
        groupData[selectedGroup].text;

    } else {

      title.innerHTML = originalTitle;
      text.innerHTML = originalText;

    }

    guide.textContent =
      selectedGroup || selectedFactor
        ? '다시 클릭하거나 빈 공간을 클릭하면 선택이 해제됩니다.'
        : originalGuide;

  }

  /* 구매 집단 선택 */

  legends.forEach(legend => {

    legend.addEventListener('click', event => {

      event.stopPropagation();

      const name = legend.dataset.group;

      selectedGroup =
        selectedGroup === name ? null : name;

      updateChart();

    });

  });

  /* 그래프 항목 선택 */

  groups.forEach(group => {

    const name = group.querySelector(
      '.bar-label'
    ).textContent.trim();

    group.setAttribute('role', 'button');
    group.setAttribute('aria-pressed', 'false');
    group.setAttribute('aria-label', name);
    group.tabIndex = 0;

    function selectFactor() {

      selectedFactor =
        selectedFactor === name ? null : name;

      updateChart();

    }

    group.addEventListener('click', event => {

      event.stopPropagation();

      selectFactor();

    });

    group.addEventListener('keydown', event => {

      if (event.key === 'Enter' || event.key === ' ') {

        event.preventDefault();

        selectFactor();

      }

    });

  });

  /* 초기 상태로 돌아가기 */

  function resetChart() {

    selectedGroup = null;
    selectedFactor = null;

    updateChart();

  }

  section.addEventListener('click', event => {

    if (!event.target.closest('.legend-item') &&
        !event.target.closest('.bar-group')) {

      resetChart();

    }

  });

  section.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

      resetChart();

    }

  });

})();
/* ========================================
   SECTION 01 : 파티클 웨이브 배경
======================================== */

(() => {

  const canvas = document.querySelector(
    '.cover-particles'
  );

  const stage = document.querySelector(
    '.cover-stage'
  );

  if (!canvas || !stage) return;

  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  let width = 0;
  let height = 0;

  let animationId = null;
  let isVisible = false;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );


  /* 캔버스 크기 설정 */

  function resizeCanvas() {

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    width = stage.clientWidth;
    height = stage.clientHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(
      dpr, 0, 0, dpr, 0, 0
    );

  }


  /* 파티클 그리기 */

  function drawParticles(time) {

    ctx.clearRect(0, 0, width, height);

    const t = time * 0.001;

    const columns = width < 768 ? 45 : 100;
    const rows = 24;

    const spacing = width / (columns - 1);


    for (let row = 0; row < rows; row++) {

      for (let col = 0; col < columns; col++) {

        const x = col * spacing;

        const wave1 = Math.sin(
          col * 0.085 +
          row * 0.18 +
          t * 0.55
        ) * height * 0.065;

        const wave2 = Math.cos(
          col * 0.045 -
          row * 0.12 +
          t * 0.35
        ) * height * 0.035;

        const y =
          height * 0.60 +
          row * height * 0.015 +
          wave1 +
          wave2;


        /* 입자 크기 */

        const radius =
          0.65 +
          row * 0.045 +
          Math.sin(col * 0.15 + t) * 0.2;


        /* 입자 밝기 */

        const opacity =
          0.08 +
          row / rows * 0.25 +
          Math.sin(
            col * 0.12 + row * 0.2 + t
          ) * 0.04;


        ctx.beginPath();

        ctx.arc(
          x,
          y,
          radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          `rgba(103, 255, 252, ${opacity})`;

        ctx.fill();

      }

    }

  }


  /* 애니메이션 실행 */

  function animateParticles(time) {

    if (!isVisible || reducedMotion.matches) {
      animationId = null;
      return;
    }

    drawParticles(time);

    animationId = requestAnimationFrame(
      animateParticles
    );

  }


  /* 화면에 보일 때만 실행 */

  const particleObserver =
    new IntersectionObserver((entries) => {

      entries.forEach((entry) => {

        isVisible = entry.isIntersecting;

        if (
          isVisible &&
          animationId === null &&
          !reducedMotion.matches
        ) {

          animationId = requestAnimationFrame(
            animateParticles
          );

        } else if (!isVisible) {

          cancelAnimationFrame(animationId);
          animationId = null;

        }

      });

    }, {
      threshold: 0.1
    });


  /* 초기 실행 */

  resizeCanvas();

  drawParticles(0);

  particleObserver.observe(stage);


  /* 화면 크기 변경 대응 */

  window.addEventListener('resize', () => {

    resizeCanvas();

    drawParticles(0);

  });


  /* 모션 설정 변경 대응 */

  reducedMotion.addEventListener('change', () => {

    cancelAnimationFrame(animationId);
    animationId = null;

    if (reducedMotion.matches) {

      drawParticles(0);

    } else if (isVisible) {

      animationId = requestAnimationFrame(
        animateParticles
      );

    }

  });

})();
/* ========================================
   SECTION 13 : ENDING INTERACTION
======================================== */

(() => {

  const endingSection = document.querySelector(
    '.ending-section'
  );

  if (!endingSection) return;

  const canvas = endingSection.querySelector(
    '.ending-particles'
  );

  const ctx = canvas.getContext('2d');

  const topButton = endingSection.querySelector(
    '.ending-top-button'
  );

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  let width = 0;
  let height = 0;
  let time = 0;
  let animationId = null;


  /* 캔버스 크기 설정 */

  function resizeEndingCanvas() {

    width = endingSection.clientWidth;
    height = endingSection.clientHeight;

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  }


  /* 파티클 웨이브 */

  function drawEndingParticles() {

    ctx.clearRect(0, 0, width, height);

    const columns = 90;
    const rows = 22;

    for (let row = 0; row < rows; row++) {

      for (let col = 0; col < columns; col++) {

        const x =
          col / (columns - 1) * width;

        const wave =
          Math.sin(col * 0.12 + time + row * 0.2) * 30
          + Math.cos(col * 0.06 - time) * 20;

        const y =
          height * 0.65
          + row * height * 0.019
          + wave;

        const radius =
          0.6 + row * 0.045;

        const opacity =
          0.1 + row * 0.014;

        ctx.beginPath();

        ctx.arc(
          x,
          y,
          radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          `rgba(103, 255, 252, ${opacity})`;

        ctx.fill();

      }

    }

    if (!reducedMotion) {

      time += 0.012;

      animationId = requestAnimationFrame(
        drawEndingParticles
      );

    }

  }


  /* 파티클 시작 */

  function startEndingParticles() {

    if (animationId !== null) return;

    resizeEndingCanvas();
    drawEndingParticles();

  }


  /* 파티클 정지 */

  function stopEndingParticles() {

    if (animationId !== null) {

      cancelAnimationFrame(animationId);
      animationId = null;

    }

  }


  /* 마지막 페이지 진입 감지 */

  const endingObserver = new IntersectionObserver(

    (entries) => {

      entries.forEach((entry) => {

        const visible =
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.5;

        endingSection.classList.toggle(
          'is-ending-visible',
          visible
        );

        if (visible) {

          startEndingParticles();

        } else {

          stopEndingParticles();

        }

      });

    },

    {
      threshold: 0.5
    }

  );

  endingObserver.observe(endingSection);


  /* 화면 크기 변경 */

  window.addEventListener('resize', () => {

    resizeEndingCanvas();

    if (
      reducedMotion &&
      endingSection.classList.contains('is-ending-visible')
    ) {

      drawEndingParticles();

    }

  });


  /* 첫 화면으로 돌아가기 */

  topButton.addEventListener('click', () => {

    if (isAnimating) return;

    isAnimating = true;

    showCover();

    document.querySelector('.cover-section')
      .scrollIntoView({
        behavior: reducedMotion ? 'instant' : 'smooth',
        block: 'start'
      });

    setTimeout(() => {

      isAnimating = false;

    }, 1400);

  });

})();

/* ========================================
   NEW SECTION : MD DESIGN IDENTITY
======================================== */

(() => {

  const section = document.querySelector(
    ".design-style-section"
  );

  if (!section) return;

  const agencies = section.querySelectorAll(
    ".design-agency"
  );

  agencies.forEach((agency) => {

    const button = agency.querySelector(
      ".design-agency-button"
    );

    button.addEventListener("click", () => {

      const wasOpen = agency.classList.contains(
        "is-open"
      );

      // 기존에 펼쳐진 기획사 닫기
      agencies.forEach((item) => {

        item.classList.remove("is-open");

        item.querySelector(
          ".design-agency-button"
        ).setAttribute("aria-expanded", "false");

        item.querySelector(
          ".design-agency-panel"
        ).inert = true;

      });

      // 선택한 기획사 펼치기
      if (!wasOpen) {

        agency.classList.add("is-open");

        button.setAttribute(
          "aria-expanded", "true"
        );

        agency.querySelector(
          ".design-agency-panel"
        ).inert = false;

      }

    });

  });

  // 화면에 진입할 때 등장 모션 실행
  const observer = new IntersectionObserver(
    (entries) => {

      entries.forEach((entry) => {

        section.classList.toggle(
          "is-design-visible",
          entry.isIntersecting
        );

      });

    },
    { threshold: 0.3 }
  );

  observer.observe(section);

})();


/* ========================================
   NEW SECTION : MD DESIGN QUIZ
======================================== */

(() => {

  const section = document.querySelector(
    ".design-quiz-section"
  );

  if (!section) return;

  const question = section.querySelector(
    ".design-quiz-question"
  );

  const result = section.querySelector(
    ".design-quiz-result"
  );

  const message = section.querySelector(
    ".design-answer-message"
  );

  const options = section.querySelectorAll(
    ".design-quiz-options button"
  );

  const resetButton = section.querySelector(
    ".design-quiz-reset"
  );

  // 기획사 선택
  options.forEach((button) => {

    button.addEventListener("click", () => {

      const answer = button.dataset.agency;

      if (answer === "SM") {

        message.textContent =
          "CORRECT! — 정답입니다.";

      } else {

        message.textContent =
          "이 디자인은 SM의 특징을 참고했습니다.";

      }

      // 질문을 숨기고 디자인 분석 공개
      question.hidden = true;
      result.hidden = false;

      resetButton.focus({
        preventScroll: true
      });

    });

  });

  // 다시 선택하기
  resetButton.addEventListener("click", () => {

    result.hidden = true;
    question.hidden = false;

    options[0].focus({
      preventScroll: true
    });

  });

  // 화면 진입 시 등장 모션
  const observer = new IntersectionObserver(
    (entries) => {

      entries.forEach((entry) => {

        section.classList.toggle(
          "is-design-visible",
          entry.isIntersecting
        );

      });

    },
    { threshold: 0.3 }
  );

  observer.observe(section);

})();
