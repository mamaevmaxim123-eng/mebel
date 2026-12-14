import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Menu, X, Search, SlidersHorizontal,
  Layers3, Sparkles, Ruler, ChevronDown, MoveUpRight, Phone, Heart
} from "lucide-react";

const categories = [
  { id: "ПВХ", title: "Фасады ПВХ", subtitle: "Практичные решения на каждый день", tone: "sand", count: "Коллекция" },
  { id: "Эмаль", title: "Фасады эмаль", subtitle: "Глубина цвета и безупречная поверхность", tone: "cream", count: "Коллекция" },
  { id: "Шпон", title: "Фасады шпон", subtitle: "Естественная красота древесины", tone: "wood", count: "Коллекция" },
  { id: "Фрезерованные фасады", title: "Фрезерованные", subtitle: "Рельеф, линии и выразительные детали", tone: "clay", count: "Коллекция" },
  { id: "Массив дерева", title: "Массив дерева", subtitle: "Натуральный материал и характер", tone: "oak", count: "Коллекция" },
  { id: "Другие", title: "Другие решения", subtitle: "Новые материалы и индивидуальные идеи", tone: "stone", count: "Развиваем ассортимент" },
];

const products = [
  { id: 1, name: "Линия 01", article: "PV-001", category: "ПВХ", style: "Современный", surface: "Матовая", color: "Молочный", tone: "ivory", description: "Лаконичный фасад с ровной поверхностью. Универсальная основа для спокойных современных интерьеров." },
  { id: 2, name: "Классика 02", article: "EM-014", category: "Эмаль", style: "Классический", surface: "Матовая", color: "Песочный", tone: "sand", description: "Сдержанная классическая геометрия и мягкий оттенок. Подходит для проектов с вниманием к деталям." },
  { id: 3, name: "Натура 03", article: "SH-008", category: "Шпон", style: "Современный", surface: "Текстурная", color: "Дуб", tone: "oak", description: "Выразительный древесный рисунок и естественная фактура шпона." },
  { id: 4, name: "Ритм 04", article: "FR-022", category: "Фрезерованные фасады", style: "Современный", surface: "Матовая", color: "Графит", tone: "graphite", description: "Ритмичный рельефный рисунок, который добавляет фасаду глубину и характер." },
  { id: 5, name: "Софт 05", article: "PV-019", category: "ПВХ", style: "Современный", surface: "Матовая", color: "Оливковый", tone: "olive", description: "Современный цвет и спокойная поверхность для выразительных мебельных композиций." },
  { id: 6, name: "Вуд 06", article: "MS-003", category: "Массив дерева", style: "Классический", surface: "Текстурная", color: "Орех", tone: "walnut", description: "Фасад из массива дерева с акцентом на натуральную текстуру." },
  { id: 7, name: "Контур 07", article: "FR-031", category: "Фрезерованные фасады", style: "Классический", surface: "Матовая", color: "Белый", tone: "white", description: "Аккуратная рамочная геометрия для классических и переходных интерьеров." },
  { id: 8, name: "Элемент 08", article: "OT-002", category: "Другие", style: "Современный", surface: "Глянцевая", color: "Тёмный", tone: "espresso", description: "Пример карточки для будущих материалов и новых направлений ассортимента." },
  { id: 9, name: "Тактильность 09", article: "EM-025", category: "Эмаль", style: "Современный", surface: "Глянцевая", color: "Тёплый серый", tone: "grey", description: "Чистая геометрия и выразительный цвет для современного проекта." },
];

const PAGES = ["home", "catalog", "materials", "works", "production", "privacy", "notfound"];

// Заголовок вкладки браузера для каждой страницы (важно для истории, закладок и поисковиков).
const PAGE_TITLES = {
  home: "Мебельная фабрика Элина — производство мебельных фасадов",
  catalog: "Каталог фасадов — Мебельная фабрика Элина",
  materials: "Материалы для фасадов — Мебельная фабрика Элина",
  works: "Наши работы — Мебельная фабрика Элина",
  production: "Производство и заявка — Мебельная фабрика Элина",
  privacy: "Политика конфиденциальности — Мебельная фабрика Элина",
  notfound: "Страница не найдена — Мебельная фабрика Элина",
};

// Страница хранится в hash (#/catalog), поэтому работают кнопки «Назад», обновление страницы и прямые ссылки.
const pageFromHash = () => {
  const page = window.location.hash.replace(/^#\/?/, "");
  if (page) return PAGES.includes(page) ? page : "notfound";
  const path = window.location.pathname.replace(/\/+$/, "");
  return path && path !== "/index.html" ? "notfound" : "home";
};

function FacadeArt({ tone = "ivory", variant = 0, compact = false, caption = false }) {
  return (
    <div className={`facade-art art-${tone} ${compact ? "art-compact" : ""} art-v${variant % 3}`} aria-hidden="true">
      <div className="art-wall" />
      <div className="art-shadow" />
      <div className="art-panel">
        <div className="art-inner">
          {variant % 3 === 1 && <div className="art-lines"><i /><i /><i /><i /></div>}
          {variant % 3 === 2 && <div className="art-frame"><span /></div>}
        </div>
      </div>
      {caption && <span className="art-caption">МЕБЕЛЬНАЯ ФАБРИКА ЭЛИНА</span>}
    </div>
  );
}

function Logo() {
  return <a className="logo" href="#/home" aria-label="Мебельная фабрика Элина — на главную">
    <span className="logo-mark"><i /><i /><i /></span>
    <span className="logo-word">Элина<span>.</span><small>МЕБЕЛЬНАЯ ФАБРИКА</small></span>
  </a>;
}


function Header({ activePage, onNavigate }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [activePage]);
  const links = [
    ["Главная", "home"], ["Каталог", "catalog"], ["Материалы", "materials"],
    ["Наши работы", "works"], ["Производство", "production"]
  ];
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="logo logo-button" onClick={() => { onNavigate("home"); setOpen(false); }} aria-label="На главную">
          <span className="logo-mark"><i /><i /><i /></span>
          <span className="logo-word">Элина<span>.</span><small>МЕБЕЛЬНАЯ ФАБРИКА</small></span>
        </button>
        <nav className={`main-nav ${open ? "nav-open" : ""}`} aria-label="Основная навигация">
          {links.map(([label, page]) => <button key={page} className={activePage === page ? "active" : ""} onClick={() => { onNavigate(page); setOpen(false); }}>{label}</button>)}
        </nav>
        <div className="header-actions">
          <a className="header-phone" href="tel:+79000000000">+7 9000000000</a>
          <button className="header-cta" onClick={() => { onNavigate("production", "request"); setOpen(false); }}>Связаться с нами <ArrowUpRight size={15} /></button>
          <a className="header-call" href="tel:+79000000000" aria-label="Позвонить: +7 9000000000"><Phone size={19} /></a>
          <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}
// as="h1" — для главного заголовка страницы (на каждой странице должен быть ровно один h1).
function SectionHeading({ eyebrow, title, text, dark = false, as: Heading = "h2" }) {
  return <div className={`section-heading ${dark ? "on-dark" : ""}`}>
    <span className="eyebrow">{eyebrow}</span>
    <div className="heading-row"><Heading>{title}</Heading>{text && <p>{text}</p>}</div>
  </div>;
}

function ProductCard({ product, onOpen, isSelected, isFavorite, onToggleFavorite }) {
  return <article className="product-card">
    <button className="product-card-open" onClick={() => onOpen(product)} aria-label={"Подробнее: " + product.name}>
      <div className="product-image"><FacadeArt tone={product.tone} variant={product.id} compact />
        <span className="product-category">{product.category}</span>
        {isSelected && <span className="product-selected">В заявке</span>}
        <span className="product-open"><ArrowUpRight size={18} /></span>
      </div>
      <div className="product-meta"><div><h3>{product.name}</h3><span>Артикул: {product.article}</span></div><span className="product-arrow"><ArrowRight size={17} /></span></div>
      <div className="product-specs"><span>{product.surface}</span><i /> <span>{product.color}</span></div>
    </button>
    <button type="button" className={"favorite-toggle " + (isFavorite ? "is-favorite" : "")}
      onClick={() => onToggleFavorite(product.id)}
      aria-label={(isFavorite ? "Убрать из избранного: " : "Добавить в избранное: ") + product.name}
      aria-pressed={isFavorite}>
      <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
    </button>
  </article>;
}

function ProductModal({ product, onClose, onAdd, isAdded }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const [view, setView] = useState(0);
  const [finishTone, setFinishTone] = useState(product?.tone || "ivory");

  useEffect(() => {
    setView(0);
    setFinishTone(product?.tone || "ivory");
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === "Escape") { onClose(); return; }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      const items = dialog ? dialog.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])") : [];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && active === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [product, onClose]);

  if (!product) return null;
  const finishOptions = [
    { label: product.color, tone: product.tone },
    { label: "Молочный", tone: "ivory" },
    { label: "Песочный", tone: "sand" },
    { label: "Дуб", tone: "oak" },
    { label: "Оливковый", tone: "olive" },
    { label: "Графит", tone: "graphite" },
  ].filter((option, index, list) => list.findIndex(item => item.tone === option.tone) === index);
  const selectedFinish = finishOptions.find(option => option.tone === finishTone) || finishOptions[0];

  return <div className="modal-backdrop" onClick={onClose}>
    <div ref={dialogRef} className="product-modal" role="dialog" aria-modal="true" aria-label={product.name} onClick={e => e.stopPropagation()}>
      <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Закрыть"><X /></button>
      <div className="modal-image">
        <FacadeArt tone={finishTone} variant={product.id + view} />
        <span className="gallery-view-label">ВИЗУАЛЬНЫЙ РАКУРС 0{view + 1}</span>
      </div>
      <div className="modal-content">
        <span className="eyebrow">{product.category}</span>
        <h2>{product.name}</h2>
        <span className="modal-article">Артикул: {product.article}</span>
        <p>{product.description}</p>
        <div className="modal-gallery">
          <span className="gallery-label">Варианты изображения</span>
          <div className="modal-thumbnails">
            {[0, 1, 2].map(index => <button key={index} type="button" className={view === index ? "active" : ""} onClick={() => setView(index)} aria-pressed={view === index} aria-label={"Показать ракурс " + (index + 1)}>
              <FacadeArt tone={finishTone} variant={product.id + index} compact />
              <small>0{index + 1}</small>
            </button>)}
          </div>
        </div>
        <div className="finish-picker">
          <span className="gallery-label">Цвет-пример: <strong>{selectedFinish.label}</strong></span>
          <div className="finish-options">
            {finishOptions.map(option => <button key={option.tone} type="button" className={"finish-swatch " + (finishTone === option.tone ? "active" : "")} onClick={() => setFinishTone(option.tone)} aria-label={"Выбрать цвет " + option.label} aria-pressed={finishTone === option.tone}>
              <span className={"finish-dot art-" + option.tone} />
            </button>)}
          </div>
        </div>
        <dl><div><dt>Поверхность</dt><dd>{product.surface}</dd></div><div><dt>Стиль</dt><dd>{product.style}</dd></div></dl>
        <p className="modal-note">Пока это демонстрационные визуализации, а не фотографии готовых изделий. Когда добавишь реальные фото, заменим ими эти ракурсы.</p>
        <button className="button button-dark modal-add-button" onClick={() => onAdd(product)} disabled={isAdded}>
          {isAdded ? "Уже добавлено в заявку" : "Добавить в заявку"} <ArrowUpRight size={16} />
        </button>
      </div>
    </div>
  </div>;
}

function RequestForm({ selectedProducts, onRemoveSelected }) {
  const [form, setForm] = useState({ name: "", phone: "", material: "", comment: "" });
  const [checked, setChecked] = useState(false);
  const [consent, setConsent] = useState(false);
  const [phoneError, setPhoneError] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setChecked(false);
    if (name === "phone") setPhoneError(false);
  };

  const submit = (event) => {
    event.preventDefault();
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15 || /[^\d\s()+-]/.test(form.phone)) {
      setPhoneError(true);
      setChecked(false);
      return;
    }
    setChecked(true);
  };

  return (
    <section className="request-section section-pad" id="request">
      <div className="request-layout">
        <div className="request-copy">
          <span className="eyebrow">ОБСУДИМ ВАШ ПРОЕКТ</span>
          <h2>Узнайте <em>стоимость.</em></h2>
          <p>Расскажите, какие фасады вам интересны. Мы сможем обсудить материалы, варианты исполнения и детали вашего проекта.</p>
          <div className="request-contact">
            <span>МОЖНО СВЯЗАТЬСЯ НАПРЯМУЮ</span>
            <a href="tel:+79000000000">+7 9000000000 <ArrowUpRight size={16} /></a>
          </div>
        </div>

        <form className="request-form" onSubmit={submit}>
          {selectedProducts.length > 0 && <div className="request-selected">
            <div className="request-selected-heading"><strong>Выбранные модели</strong><span>{selectedProducts.length}</span></div>
            {selectedProducts.map(product => <div className="request-selected-item" key={product.id}>
              <span>{product.name} <small>({product.article})</small></span>
              <button type="button" onClick={() => onRemoveSelected(product.id)} aria-label={"Убрать " + product.name + " из заявки"}><X size={15} /></button>
            </div>)}
          </div>}
          <label>
            <span>Ваше имя</span>
            <input name="name" value={form.name} onChange={update} placeholder="Как к вам обращаться" required />
          </label>
          <label>
            <span>Номер телефона</span>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={update} placeholder="+7 (___) ___-__-__" aria-invalid={phoneError} aria-describedby={phoneError ? "phone-error" : undefined} required />
            {phoneError && <small id="phone-error" className="field-error" role="alert">Введите корректный номер телефона, например +7 900 000-00-00</small>}
          </label>
          <label>
            <span>Интересующий материал</span>
            <select name="material" value={form.material} onChange={update} required>
              <option value="">Выберите материал</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}
              <option value="Пока не определился">Пока не определился</option>
            </select>
          </label>
          <label>
            <span>Комментарий к проекту</span>
            <textarea name="comment" value={form.comment} onChange={update} placeholder="Размеры, количество или пожелания — если уже знаете" rows="4" />
          </label>
          <label className="privacy-consent">
            <input type="checkbox" checked={consent} onChange={event => { setConsent(event.target.checked); setChecked(false); }} required />
            <span>Согласен на обработку персональных данных и принимаю <a href="#/privacy" target="_blank" rel="noreferrer">политику конфиденциальности</a>.</span>
          </label>
          <button className="button button-dark request-submit" type="submit">Подготовить заявку <ArrowUpRight size={16} /></button>
          {checked && <p className="request-status" role="status">Поля заполнены. Отправка заявок пока не подключена — данные не отправлены. Следующим шагом настроим получение заявок.</p>}
          <p className="request-privacy">Пока форма работает в демонстрационном режиме и не передаёт введённые данные на сервер.</p>
        </form>
      </div>
    </section>
  );
}

function App() {
  const [activePage, setActivePage] = useState(pageFromHash);
  const pendingScroll = useRef(null);
  const [activeCategory, setActiveCategory] = useState("Все");
  const [style, setStyle] = useState("Все стили");
  const [surface, setSurface] = useState("Любая поверхность");
  const [color, setColor] = useState("Любой цвет");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("elina-favorite-products") || "[]");
      return Array.isArray(saved) ? saved.filter(id => products.some(product => product.id === id)) : [];
    } catch { return []; }
  });
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const scrollToTarget = () => {
    const id = pendingScroll.current;
    pendingScroll.current = null;
    const element = id ? document.getElementById(id) : null;
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Синхронизация с адресной строкой: «Назад»/«Вперёд» и ручное изменение hash.
  useEffect(() => {
    const onHashChange = () => setActivePage(pageFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => { scrollToTarget(); }, [activePage]);
  useEffect(() => { document.title = PAGE_TITLES[activePage]; }, [activePage]);
  useEffect(() => {
    try { window.localStorage.setItem("elina-favorite-products", JSON.stringify(favoriteIds)); }
    catch { /* Избранное продолжит работать до закрытия вкладки, если хранилище недоступно. */ }
  }, [favoriteIds]);

  const toggleFavorite = (id) => setFavoriteIds(previous =>
    previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]
  );

  // Режим избранного показывает все сохранённые модели, не ограничивая их старыми фильтрами.
  const toggleFavoritesFilter = () => {
    if (!favoritesOnly) {
      setActiveCategory("Все");
      setStyle("Все стили");
      setSurface("Любая поверхность");
      setColor("Любой цвет");
      setSearch("");
    }
    setFavoritesOnly(value => !value);
  };

  const navigate = (page, sectionId = null) => {
    pendingScroll.current = sectionId;
    if (page === activePage) { scrollToTarget(); return; }
    window.location.hash = `/${page}`;
  };

  const closeModal = useCallback(() => setSelected(null), []);
  const selectedProducts = products.filter(product => selectedProductIds.includes(product.id));
  const addProductToRequest = (product) => {
    setSelectedProductIds(previous => previous.includes(product.id) ? previous : [...previous, product.id]);
    setSelected(null);
    navigate("production", "request");
  };
  const removeProductFromRequest = (id) => setSelectedProductIds(previous => previous.filter(productId => productId !== id));

  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => products.filter(p =>
    (activeCategory === "Все" || p.category === activeCategory) &&
    (style === "Все стили" || p.style === style) &&
    (surface === "Любая поверхность" || p.surface === surface) &&
    (color === "Любой цвет" || p.color === color) &&
    (!favoritesOnly || favoriteIds.includes(p.id)) &&
    `${p.name} ${p.article} ${p.category} ${p.color}`.toLowerCase().includes(query)
  ), [activeCategory, style, surface, color, query, favoritesOnly, favoriteIds]);

  const resetFilters = () => { setActiveCategory("Все"); setStyle("Все стили"); setSurface("Любая поверхность"); setColor("Любой цвет"); setSearch(""); setFavoritesOnly(false); };
  // Переход в каталог из «Материалов»/футера: выбираем категорию и сбрасываем скрытые фильтры.
  const openCategory = (id) => { resetFilters(); setActiveCategory(id); navigate("catalog"); };
  const activeFilterCount = [
    activeCategory !== "Все",
    style !== "Все стили",
    surface !== "Любая поверхность",
    color !== "Любой цвет",
    search.trim() !== "",
    favoritesOnly
  ].filter(Boolean).length;
  const modelWord = (count) => {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return "модель";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "модели";
    return "моделей";
  };

  return <div id="top">
    <Header activePage={activePage} onNavigate={navigate} />
    <main className="tab-page" key={activePage}>
      {activePage === "home" && <>
        <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-line" /> ПРОИЗВОДСТВО МЕБЕЛЬНЫХ ФАСАДОВ</span>
          <h1>Форма, которая<br /><em>создаёт характер.</em></h1>
          <p>Мебельные фасады для пространств, в которых важна каждая деталь. Материалы, фактуры и решения для вашего проекта.</p>
          <div className="hero-actions"><a className="button button-dark" href="#/catalog">Смотреть каталог <ArrowUpRight size={16} /></a><a className="text-link" href="#/production">О производстве <ArrowDown size={15} /></a></div>
          <div className="hero-footnote"><span>01 / 06</span><span className="hero-footnote-line" /><span>МАТЕРИАЛЫ · ФАКТУРЫ · ФОРМА</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-visual-main"><FacadeArt tone="sand" variant={2} caption /></div>
          <div className="hero-side-note">FORM<br />FOLLOWS<br />DETAIL</div>
          <div className="hero-image-label"><span>COLLECTION</span><strong>Материалы и поверхности</strong></div>
          <div className="hero-stamp">F<br /><small>01</small></div>
        </div>
      </section>
        <section className="intro-strip">
        <span>МЕБЕЛЬНАЯ ФАБРИКА ЭЛИНА</span>
        <p>Продуманный внешний вид начинается с деталей.</p>
        <span>ЯБЛОНОВСКИЙ · РОССИЯ</span>
      </section>
      <section className="advantages-section section-pad" id="advantages">
  <div className="section-heading">
    <span className="eyebrow">ПОЧЕМУ ВЫБИРАЮТ НАС</span>
    <div className="heading-row">
      <h2>Наши <em>преимущества.</em></h2>
      <p>Создаём мебельные фасады, уделяя внимание материалам, форме и деталям.</p>
    </div>
  </div>

  <div className="advantages-grid">
    <button type="button" className="advantage-card" onClick={() => navigate("materials")} aria-label="Открыть список материалов">
      <span>01</span>
      <Layers3 size={28} />
      <h3>Разнообразие материалов</h3>
      <p>ПВХ, эмаль, шпон, массив дерева и фрезерованные фасады.</p>
      <small className="advantage-action">Смотреть материалы <ArrowUpRight size={14} /></small>
    </button>

    <button type="button" className="advantage-card" onClick={() => navigate("catalog")} aria-label="Открыть каталог для разных проектов">
      <span>02</span>
      <Ruler size={28} />
      <h3>Для разных проектов</h3>
      <p>Решения для частных интерьеров и мебельных производств.</p>
      <small className="advantage-action">Перейти в каталог <ArrowUpRight size={14} /></small>
    </button>

    <button type="button" className="advantage-card" onClick={() => navigate("production")} aria-label="Подробнее о собственном производстве">
      <span>03</span>
      <Sparkles size={28} />
      <h3>Собственное производство</h3>
      <p>Наш производственный цех находится в пгт. Яблоновский.</p>
      <small className="advantage-action">О производстве <ArrowUpRight size={14} /></small>
    </button>

    <button type="button" className="advantage-card" onClick={() => navigate("catalog")} aria-label="Посмотреть ассортимент">
      <span>04</span>
      <ArrowUpRight size={28} />
      <h3>Развитие ассортимента</h3>
      <p>Постоянно расширяем коллекцию материалов и вариантов фасадов.</p>
      <small className="advantage-action">Посмотреть ассортимент <ArrowUpRight size={14} /></small>
    </button>
  </div>
</section>
        <section className="statement-section">
        <div className="statement-mark" aria-hidden="true">“</div>
        <span className="eyebrow">ФИЛОСОФИЯ ФАБРИКИ</span>
        <h2>Красота — в точности.<br /><em>Характер — в деталях.</em></h2>
        <p>Фасад задаёт настроение мебели. Поэтому важны не только цвет и форма, но и ощущение поверхности, точность линий и качество исполнения.</p>
        <button type="button" className="statement-link" onClick={() => navigate("production")}>Узнать о подходе <ArrowUpRight size={16} /></button>
      </section>
      </>}
      {activePage === "materials" && <>
        <section className="categories-section section-pad" id="materials">
        <SectionHeading as="h1" eyebrow="01 / НАПРАВЛЕНИЯ" title={<>Материалы<br /><em>для вашей идеи.</em></>} text="Выберите направление, чтобы познакомиться с коллекцией фасадов и доступными решениями." />
        <div className="category-grid">
          {categories.map((cat, i) => <button key={cat.id} className={`category-card category-${cat.tone}`} onClick={() => openCategory(cat.id)}>
            <div className="category-art"><FacadeArt tone={["ivory","sand","oak","clay","walnut","grey"][i]} variant={i} compact /></div>
            <div className="category-info"><span>{String(i + 1).padStart(2, "0")} / {cat.count}</span><h3>{cat.title}</h3><p>{cat.subtitle}</p><ArrowUpRight size={19} /></div>
          </button>)}
        </div>
        <section className="materials-compare" aria-labelledby="materials-compare-title">
          <div className="compare-heading">
            <span className="eyebrow">ПОДБОР МАТЕРИАЛА</span>
            <h2 id="materials-compare-title">Сравните <em>материалы.</em></h2>
            <p>Краткий ориентир по особенностям фасадов. Итоговые характеристики зависят от конкретного покрытия, конструкции и технологии изготовления.</p>
          </div>
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead><tr><th>Материал</th><th>Стоимость</th><th>Влагостойкость</th><th>Уход</th></tr></thead>
              <tbody>
                <tr><th scope="row">ПВХ</th><td>Рассчитывается по проекту</td><td>Хорошая при качественной обработке кромок</td><td>Мягкая ткань, без абразивов</td></tr>
                <tr><th scope="row">Эмаль</th><td>Зависит от цвета и покрытия</td><td>Зависит от системы покрытия</td><td>Мягкая ткань, беречь от ударов</td></tr>
                <tr><th scope="row">Шпон</th><td>Зависит от породы и отделки</td><td>Требует защиты от влаги</td><td>Без избытка воды</td></tr>
                <tr><th scope="row">Массив дерева</th><td>Зависит от породы и конструкции</td><td>Чувствителен к перепадам влажности</td><td>Деликатный уход</td></tr>
                <tr><th scope="row">Фрезерованные</th><td>Зависит от материала основы</td><td>Зависит от основы и покрытия</td><td>По материалу основы</td></tr>
              </tbody>
            </table>
          </div>
          <p className="compare-note">Это общие ориентиры, а не техническая спецификация конкретной модели. Точные параметры и стоимость уточняются при расчёте заказа.</p>
        </section>
      </section>
      </>}
      {activePage === "catalog" && <>
        <section className="catalog-section section-pad" id="catalog">
        <SectionHeading as="h1" eyebrow="02 / КАТАЛОГ" title={<>Найдите свою<br /><em>форму и фактуру.</em></>} text="Коллекция будет постепенно пополняться. Используйте фильтры, чтобы подобрать подходящее направление." />
        <div className="catalog-toolbar">
          <div className="category-tabs" aria-label="Категории фасадов">
            {["Все", ...categories.map(c => c.id)].map(c => {
              const count = c === "Все" ? products.length : products.filter(p => p.category === c).length;
              return <button key={c} className={activeCategory === c ? "active" : ""} aria-pressed={activeCategory === c} onClick={() => setActiveCategory(c)}>
                <span>{c === "Фрезерованные фасады" ? "Фрезерованные" : c}</span><small>{count}</small>
              </button>;
            })}
          </div>
          <div className="catalog-toolbar-actions">
            <button type="button" className={"favorites-filter " + (favoritesOnly ? "active" : "")} onClick={toggleFavoritesFilter} aria-pressed={favoritesOnly}>
              <Heart size={15} fill={favoritesOnly ? "currentColor" : "none"} /> Избранное <span>{favoriteIds.length}</span>
            </button>
            <button className={"filter-toggle " + (filtersOpen ? "active" : "")} onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen} aria-controls="catalog-filters">
              <SlidersHorizontal size={16} /> Фильтры {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>} <ChevronDown size={15} />
            </button>
          </div>
        </div>
        <div id="catalog-filters" className={"filter-panel " + (filtersOpen ? "filter-visible" : "")} aria-hidden={!filtersOpen}>
          <label className="search-field"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по названию или артикулу" /></label>
          <label><span>Внешний вид</span><select value={style} onChange={e => setStyle(e.target.value)}><option>Все стили</option><option>Современный</option><option>Классический</option></select></label>
          <label><span>Поверхность</span><select value={surface} onChange={e => setSurface(e.target.value)}><option>Любая поверхность</option><option>Матовая</option><option>Глянцевая</option><option>Текстурная</option></select></label>
          <label><span>Цвет</span><select value={color} onChange={e => setColor(e.target.value)}><option>Любой цвет</option>{[...new Set(products.map(p => p.color))].map(c => <option key={c}>{c}</option>)}</select></label>
          <button className="reset-button" onClick={resetFilters}>Сбросить фильтры</button>
        </div>
        <div className="results-line">
          <span>Найдено: <strong>{filtered.length}</strong> {modelWord(filtered.length)}</span>
          <div className="results-actions">
            {activeFilterCount > 0 && <button className="clear-filters" onClick={resetFilters}>Сбросить всё <X size={13} /></button>}
            <span>КОЛЛЕКЦИЯ ФАБРИКИ / 2026</span>
          </div>
        </div>
        <div className="product-grid">
          {filtered.map((p) => <ProductCard key={p.id} product={p} onOpen={setSelected}
            isSelected={selectedProductIds.includes(p.id)} isFavorite={favoriteIds.includes(p.id)} onToggleFavorite={toggleFavorite} />)}
        </div>
        {filtered.length === 0 && <div className="empty-state"><Heart size={28} /><h3>{favoritesOnly ? "В избранном пока пусто" : "Ничего не найдено"}</h3><p>{favoritesOnly ? "Нажмите на сердечко у понравившейся модели, чтобы сохранить её здесь." : "Попробуйте изменить параметры поиска."}</p><button className="text-link" onClick={resetFilters}>{favoritesOnly ? "Показать весь каталог" : "Сбросить фильтры"}</button></div>}
        <p className="catalog-disclaimer">Названия, артикулы и варианты в каталоге приведены для демонстрации дизайна. Реальный ассортимент будет внесён позднее.</p>
      </section>
      </>}
      {activePage === "works" && <>
        <section className="works-section section-pad" id="works">
        <SectionHeading as="h1" eyebrow="03 / ВИЗУАЛЬНЫЙ АРХИВ" title={<>Поверхности,<br /><em>которые говорят сами.</em></>} text="Здесь появятся фотографии готовых фасадов, детали фактур и примеры реализованных решений." />
        <div className="works-grid">
          <div className="work-tile work-large"><FacadeArt tone="oak" variant={1} /><span>01 / НАТУРАЛЬНАЯ ФАКТУРА</span></div>
          <div className="work-tile"><FacadeArt tone="olive" variant={0} /><span>02 / ЦВЕТ И ПОВЕРХНОСТЬ</span></div>
          <div className="work-tile"><FacadeArt tone="graphite" variant={2} /><span>03 / ГЕОМЕТРИЯ ФАСАДА</span></div>
        </div>
        <p className="placeholder-note">Временные визуальные материалы. Собственные фотографии компании будут добавлены позже.</p>
      </section>
      </>}
      {activePage === "production" && <>
        <section className="production-section production-section-no-photo" id="production">
        <div className="production-copy">
          <span className="eyebrow">04 / ПРОИЗВОДСТВО</span>
          <h1>Внимание<br />к каждой <em>детали.</em></h1>
          <p>Мебельная фабрика Элина — производство мебельных фасадов. Здесь будут представлены материалы, направления ассортимента и возможности производства.</p>
          <div className="production-points"><div><Sparkles size={18} /><span>Разнообразие материалов и отделок</span></div><div><Ruler size={18} /><span>Решения для разных мебельных проектов</span></div><div><Layers3 size={18} /><span>Внимание к форме и фактуре</span></div></div>
          <div className="workshop"><span className="workshop-icon"><MoveUpRight size={18} /></span><div><small>НАШЕ ПРОИЗВОДСТВО</small><strong>Цех в пгт. Яблоновский</strong></div></div>
          <a className="production-contact" href="tel:+79000000000">Позвонить: +7 9000000000 <ArrowUpRight size={16} /></a>
        </div>
      </section>
        <RequestForm selectedProducts={selectedProducts} onRemoveSelected={removeProductFromRequest} />
      </>}
      {activePage === "privacy" && <section className="privacy-page section-pad">
        <SectionHeading as="h1" eyebrow="ИНФОРМАЦИЯ ДЛЯ ПОСЕТИТЕЛЕЙ" title={<>Политика <em>конфиденциальности.</em></>} text="Порядок работы с персональными данными на сайте мебельной фабрики «Элина»." />
        <div className="privacy-document">
          <p><strong>Важно:</strong> это предварительный шаблон. Перед публикацией владелец сайта должен указать полное наименование оператора, адрес и контактный email, а также проверить текст с учётом фактического порядка обработки данных.</p>
          <h2>1. Оператор персональных данных</h2>
          <p>Оператор: [указать полное наименование организации или ФИО индивидуального предпринимателя]. Адрес: [указать юридический адрес]. Контактный email: [указать email для обращений по вопросам персональных данных].</p>
          <h2>2. Какие данные могут обрабатываться</h2>
          <p>При обращении через форму пользователь может указать имя, номер телефона, интересующий материал и комментарий к проекту. Не указывайте в комментарии паспортные, платёжные и иные избыточные сведения.</p>
          <h2>3. Цели обработки</h2>
          <p>Данные предназначены для связи с пользователем, уточнения параметров заказа, подготовки расчёта и ответа на обращение.</p>
          <h2>4. Передача и хранение</h2>
          <p>Данные не должны передаваться третьим лицам, кроме случаев, предусмотренных законом или необходимых для обработки обращения с надлежащими мерами защиты. Срок хранения и порядок удаления данных оператор должен определить и указать до запуска реальной отправки заявок.</p>
          <h2>5. Права пользователя</h2>
          <p>Пользователь может запросить сведения об обработке своих персональных данных, потребовать уточнения, блокирования или удаления данных в случаях, предусмотренных применимым законодательством, обратившись к оператору по указанным выше контактам.</p>
          <h2>6. Текущий режим сайта</h2>
          <p>В текущей демонстрационной версии форма не отправляет и не сохраняет введённые данные на сервере. Перед подключением реальной отправки заявок эту политику необходимо актуализировать и настроить получение согласия пользователя.</p>
        </div>
        <button className="button button-dark privacy-back" onClick={() => navigate("home")}>Вернуться на главную <ArrowRight size={16} /></button>
      </section>}
      {activePage === "notfound" && <section className="not-found-page section-pad">
        <span className="eyebrow">ОШИБКА 404</span>
        <h1>Кажется, эта <em>страница потерялась.</em></h1>
        <p>Такой страницы нет или она была перемещена. Вернитесь на главную и продолжайте знакомство с фасадами.</p>
        <button className="button button-dark" onClick={() => navigate("home")}>На главную <ArrowRight size={16} /></button>
      </section>}
    </main>
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand"><Logo /><p>Мебельные фасады.<br />Материалы, фактуры и характер.</p></div>
        <div className="footer-column"><span>НАВИГАЦИЯ</span>
          {[
            ["Главная","home"],["Каталог","catalog"],["Материалы","materials"],["Наши работы","works"],["Производство","production"]
          ].map(([label,page]) => <button key={page} className="footer-nav-button" onClick={() => navigate(page)}>{label}</button>)}
        </div>
        <div className="footer-column"><span>КАТАЛОГ</span>{categories.map(c => <button className="footer-nav-button" key={c.id} onClick={() => openCategory(c.id)}>{c.title}</button>)}</div>
        <div className="footer-location"><span>ПРОИЗВОДСТВО И КОНТАКТЫ</span><strong>Цех в пгт. Яблоновский</strong><a className="footer-phone" href="tel:+79000000000">+7 9000000000</a><p>Свяжитесь с нами, чтобы обсудить ваш проект и условия сотрудничества.</p></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Мебельная фабрика Элина. Все права защищены.</span><button className="footer-nav-button" onClick={() => navigate("privacy")}>Политика конфиденциальности</button><span>Презентационная версия сайта</span><button className="footer-nav-button" onClick={() => navigate("home")}>На главную ↑</button></div>
    </footer>
    <ProductModal product={selected} onClose={closeModal} onAdd={addProductToRequest} isAdded={selected ? selectedProductIds.includes(selected.id) : false} />
  </div>;
}
export default App;