import KitchenJourney from "./KitchenJourney.jsx";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Heart, Menu, Phone, Search, X } from "lucide-react";
import { categories, products } from "./data.js";

const PHONE = "+7 9000000000";
const PHONE_HREF = "tel:+79000000000";
// Адрес, куда уходят заявки (например, endpoint Formspree). Задаётся в .env — см. .env.example
const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || "";

const NAV = [
  ["Главная", "home"],
  ["Каталог", "catalog"],
  ["Материалы", "materials"],
  ["Наши работы", "works"],
  ["Производство", "production"],
];
const PAGES = [...NAV.map(([, page]) => page), "privacy", "notfound"];

const SITE = "Мебельная фабрика Элина";
const PAGE_TITLES = {
  home: `${SITE} — производство мебельных фасадов`,
  catalog: `Каталог фасадов — ${SITE}`,
  materials: `Материалы для фасадов — ${SITE}`,
  works: `Наши работы — ${SITE}`,
  production: `Производство и заявка — ${SITE}`,
  privacy: `Политика конфиденциальности — ${SITE}`,
  notfound: `Страница не найдена — ${SITE}`,
};

// Страница хранится в hash (#/catalog): работают кнопка «Назад», обновление и прямые ссылки.
const pageFromHash = () => {
  const page = window.location.hash.replace(/^#\/?/, "");
  if (page) return PAGES.includes(page) ? page : "notfound";
  const path = window.location.pathname.replace(/\/+$/, "");
  return path && path !== "/index.html" ? "notfound" : "home";
};

const modelWord = (count) => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "модель";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "модели";
  return "моделей";
};

// Условное изображение фасада, пока нет настоящих фотографий.
function Swatch({ tone = "ivory", variant = 0 }) {
  return (
    <div className={`swatch swatch-${tone} swatch-v${variant % 3}`} aria-hidden="true">
      <span className="swatch-panel" />
    </div>
  );
}

function Header({ activePage }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [activePage]);

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href="#/home" aria-label={`${SITE} — на главную`}>
          <strong>Элина</strong>
          <span>мебельные фасады</span>
        </a>
        <nav id="site-nav" className={"nav" + (open ? " is-open" : "")} aria-label="Основная навигация" onClick={() => setOpen(false)}>
          {NAV.map(([label, page]) => (
            <a key={page} href={`#/${page}`} aria-current={activePage === page ? "page" : undefined}>{label}</a>
          ))}
        </nav>
        <div className="header-contact">
          <a className="header-phone" href={PHONE_HREF}>{PHONE}</a>
          <a className="header-call" href={PHONE_HREF} aria-label={`Позвонить: ${PHONE}`}><Phone size={20} /></a>
          <button type="button" className="nav-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-nav" aria-label={open ? "Закрыть меню" : "Открыть меню"}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}

// Рисунок условного изображения зависит от типа фасада: гладкий, фрезерованный или рамочный.
const VARIANT_BY_CATEGORY = { "ПВХ": 0, "Эмаль": 2, "Шпон": 0, "Фрезерованные фасады": 1, "Массив дерева": 2, "Другие": 0 };

function ProductCard({ product, onOpen, isSelected, isFavorite, onToggleFavorite }) {
  return (
    <article className="product">
      <button type="button" className="product-open" onClick={() => onOpen(product)}>
        <span className="product-image">
          <Swatch tone={product.tone} variant={VARIANT_BY_CATEGORY[product.category]} />
          {isSelected && <span className="product-flag">В заявке</span>}
        </span>
        <span className="product-name">{product.name}</span>
        <span className="product-meta">{product.category} · {product.article}</span>
        <span className="product-meta">{product.surface}, {product.color.toLowerCase()}</span>
      </button>
      <button
        type="button"
        className={"fav" + (isFavorite ? " is-on" : "")}
        onClick={() => onToggleFavorite(product.id)}
        aria-pressed={isFavorite}
        aria-label={(isFavorite ? "Убрать из избранного: " : "Добавить в избранное: ") + product.name}
      >
        <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
      </button>
    </article>
  );
}

function ProductModal({ product, onClose, onAdd, isAdded }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const [finishTone, setFinishTone] = useState(product?.tone || "ivory");

  useEffect(() => { setFinishTone(product?.tone || "ivory"); }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === "Escape") { onClose(); return; }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      const items = dialog ? dialog.querySelectorAll("button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])") : [];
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
  ].filter((option, index, list) => list.findIndex((item) => item.tone === option.tone) === index);
  const selectedFinish = finishOptions.find((option) => option.tone === finishTone) || finishOptions[0];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div ref={dialogRef} className="modal" role="dialog" aria-modal="true" aria-label={product.name} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Закрыть"><X size={20} /></button>
        <div className="modal-image"><Swatch tone={finishTone} variant={VARIANT_BY_CATEGORY[product.category]} /></div>
        <div className="modal-body">
          <p className="kicker">{product.category}</p>
          <h2>{product.name}</h2>
          <p className="muted">Артикул {product.article}</p>
          <p>{product.description}</p>
          <dl className="specs">
            <div><dt>Поверхность</dt><dd>{product.surface}</dd></div>
            <div><dt>Стиль</dt><dd>{product.style}</dd></div>
          </dl>
          <div className="finish">
            <p className="finish-label">Пример другого цвета: <strong>{selectedFinish.label}</strong></p>
            <div className="finish-options">
              {finishOptions.map((option) => (
                <button
                  key={option.tone}
                  type="button"
                  className={"finish-dot swatch-" + option.tone + (finishTone === option.tone ? " is-on" : "")}
                  onClick={() => setFinishTone(option.tone)}
                  aria-pressed={finishTone === option.tone}
                  aria-label={"Показать цвет: " + option.label}
                />
              ))}
            </div>
          </div>
          <p className="note">Изображение условное, это не фотография изделия.</p>
          <button type="button" className="btn btn-primary" onClick={() => onAdd(product)} disabled={isAdded}>
            {isAdded ? "Уже в заявке" : "Добавить в заявку"}
          </button>
        </div>
      </div>
    </div>
  );
}

function RequestForm({ selectedProducts, onRemoveSelected }) {
  const emptyForm = { name: "", phone: "", material: "", comment: "" };
  const [form, setForm] = useState(emptyForm);
  const [consent, setConsent] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  // idle | sending | sent | error | demo
  const [status, setStatus] = useState("idle");

  const update = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (status !== "sending") setStatus("idle");
    if (name === "phone") setPhoneError(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15 || /[^\d\s()+-]/.test(form.phone)) {
      setPhoneError(true);
      setStatus("idle");
      return;
    }
    if (!FORM_ENDPOINT) { setStatus("demo"); return; }

    setStatus("sending");
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, models: selectedProducts.map((p) => `${p.name} (${p.article})`) }),
      });
      if (!response.ok) throw new Error("bad status " + response.status);
      setForm(emptyForm);
      setConsent(false);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="block block-tinted" id="request">
      <div className="wrap request">
        <div className="request-intro">
          <h2>Заявка на расчёт</h2>
          <p>Напишите, какие фасады вас интересуют: материал, примерные размеры, количество. Если что-то пока неизвестно, оставьте поле пустым.</p>
          <p className="request-phone">Можно просто позвонить:<br /><a href={PHONE_HREF}>{PHONE}</a></p>
        </div>

        <form className="form" onSubmit={submit}>
          {selectedProducts.length > 0 && (
            <div className="chosen">
              <p><strong>Выбрано из каталога:</strong></p>
              <ul>
                {selectedProducts.map((product) => (
                  <li key={product.id}>
                    <span>{product.name} <small>{product.article}</small></span>
                    <button type="button" onClick={() => onRemoveSelected(product.id)} aria-label={`Убрать ${product.name} из заявки`}><X size={16} /></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <label>
            <span>Имя</span>
            <input name="name" value={form.name} onChange={update} autoComplete="name" required />
          </label>
          <label>
            <span>Телефон</span>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={update} placeholder="+7 900 000-00-00" aria-invalid={phoneError} aria-describedby={phoneError ? "phone-error" : undefined} required />
            {phoneError && <small id="phone-error" className="field-error" role="alert">Проверьте номер: например, +7 900 000-00-00</small>}
          </label>
          <label>
            <span>Материал</span>
            <select name="material" value={form.material} onChange={update} required>
              <option value="">Выберите материал</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}
              <option value="Пока не определился">Пока не определился</option>
            </select>
          </label>
          <label>
            <span>Комментарий</span>
            <textarea name="comment" value={form.comment} onChange={update} rows="4" placeholder="Размеры, количество, пожелания" />
          </label>
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
            <span>Согласен на обработку персональных данных, <a href="#/privacy" target="_blank" rel="noreferrer">политика конфиденциальности</a></span>
          </label>
          <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Отправляем…" : "Отправить заявку"}
          </button>
          {status === "sent" && <p className="status status-ok" role="status">Заявка отправлена. Мы свяжемся с вами по указанному телефону.</p>}
          {status === "error" && <p className="status status-bad" role="alert">Не удалось отправить заявку. Попробуйте ещё раз или позвоните: <a href={PHONE_HREF}>{PHONE}</a></p>}
          {status === "demo" && <p className="status" role="status">Отправка заявок на сайте пока не подключена, данные никуда не переданы. Позвоните нам: <a href={PHONE_HREF}>{PHONE}</a></p>}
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
      return Array.isArray(saved) ? saved.filter((id) => products.some((product) => product.id === id)) : [];
    } catch { return []; }
  });
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  useEffect(() => {
    const onHashChange = () => setActivePage(pageFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const scrollToTarget = () => {
    const id = pendingScroll.current;
    pendingScroll.current = null;
    const element = id ? document.getElementById(id) : null;
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0 });
  };

  useEffect(() => { scrollToTarget(); }, [activePage]);
  useEffect(() => { document.title = PAGE_TITLES[activePage]; }, [activePage]);
  useEffect(() => {
    try { window.localStorage.setItem("elina-favorite-products", JSON.stringify(favoriteIds)); }
    catch { /* без localStorage избранное работает до закрытия вкладки */ }
  }, [favoriteIds]);

  const navigate = (page, sectionId = null) => {
    pendingScroll.current = sectionId;
    if (page === activePage) { scrollToTarget(); return; }
    window.location.hash = `/${page}`;
  };

  const toggleFavorite = (id) => setFavoriteIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);

  const resetFilters = () => {
    setActiveCategory("Все");
    setStyle("Все стили");
    setSurface("Любая поверхность");
    setColor("Любой цвет");
    setSearch("");
    setFavoritesOnly(false);
  };

  // Режим избранного показывает все сохранённые модели независимо от прежних фильтров.
  const toggleFavoritesFilter = () => {
    if (!favoritesOnly) {
      setActiveCategory("Все");
      setStyle("Все стили");
      setSurface("Любая поверхность");
      setColor("Любой цвет");
      setSearch("");
    }
    setFavoritesOnly((value) => !value);
  };

  const openCategory = (id) => { resetFilters(); setActiveCategory(id); navigate("catalog"); };

  const closeModal = useCallback(() => setSelected(null), []);
  const selectedProducts = products.filter((product) => selectedProductIds.includes(product.id));
  const addProductToRequest = (product) => {
    setSelectedProductIds((prev) => prev.includes(product.id) ? prev : [...prev, product.id]);
    setSelected(null);
    navigate("production", "request");
  };
  const removeProductFromRequest = (id) => setSelectedProductIds((prev) => prev.filter((productId) => productId !== id));

  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => products.filter((p) =>
    (activeCategory === "Все" || p.category === activeCategory) &&
    (style === "Все стили" || p.style === style) &&
    (surface === "Любая поверхность" || p.surface === surface) &&
    (color === "Любой цвет" || p.color === color) &&
    (!favoritesOnly || favoriteIds.includes(p.id)) &&
    `${p.name} ${p.article} ${p.category} ${p.color}`.toLowerCase().includes(query)
  ), [activeCategory, style, surface, color, query, favoritesOnly, favoriteIds]);

  const filtersActive = activeCategory !== "Все" || style !== "Все стили" || surface !== "Любая поверхность" || color !== "Любой цвет" || query !== "" || favoritesOnly;

  const renderCard = (p) => (
    <ProductCard key={p.id} product={p} onOpen={setSelected}
      isSelected={selectedProductIds.includes(p.id)} isFavorite={favoriteIds.includes(p.id)} onToggleFavorite={toggleFavorite} />
  );

  return (
    <div id="top">
      <Header activePage={activePage} />
      <main>
        {activePage === "home" && <>
          <section className="hero">
            <div className="wrap hero-grid">
              <div className="hero-text">
                <h1>Мебельные фасады от производителя</h1>
                <p className="lead">ПВХ, эмаль, шпон, массив дерева и фрезерованные фасады. Собственный цех в пгт. Яблоновский. Работаем с частными заказчиками и мебельными производствами.</p>
                <div className="actions">
                  <button type="button" className="btn btn-primary" onClick={() => navigate("production", "request")}>Рассчитать стоимость</button>
                  <a className="btn btn-ghost" href="#/catalog">Смотреть каталог</a>
                </div>
                <p className="hero-phone">Или позвоните: <a href={PHONE_HREF}>{PHONE}</a></p>
              </div>
              <div className="doors" role="group" aria-label="Материалы фасадов">
                {categories.slice(0, 5).map((c) => (
                  <button key={c.id} type="button" className="door" onClick={() => openCategory(c.id)} aria-label={`Каталог: ${c.title}`}>
                    <Swatch tone={c.tone} variant={c.variant} />
                    <span className="door-label">{c.short}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <KitchenJourney />

          <section className="block">
            <div className="wrap">
              <div className="block-head">
                <h2>Материалы</h2>
                <a className="more" href="#/materials">Сравнить материалы <ArrowRight size={16} /></a>
              </div>
              <ul className="material-list">
                {categories.map((c) => (
                  <li key={c.id}>
                    <button type="button" className="material-row" onClick={() => openCategory(c.id)}>
                      <span className="material-thumb"><Swatch tone={c.tone} variant={c.variant} /></span>
                      <span className="material-text"><strong>{c.title}</strong><span>{c.note}</span></span>
                      <ArrowRight size={18} className="material-arrow" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="block block-tinted">
            <div className="wrap">
              <div className="block-head">
                <h2>Из каталога</h2>
                <a className="more" href="#/catalog">Весь каталог <ArrowRight size={16} /></a>
              </div>
              <div className="product-grid">
                {[products[0], products[2], products[5]].map(renderCard)}
              </div>
            </div>
          </section>

          <section className="block">
            <div className="wrap about">
              <div>
                <h2>О производстве</h2>
                <p>Фабрика «Элина» делает мебельные фасады в собственном цехе в пгт. Яблоновский. Заказы принимаем как для частных интерьеров, так и для мебельных производств.</p>
                <p>Ассортимент материалов и вариантов фасадов постепенно расширяем. Если нужного нет в каталоге, спросите: возможно, мы сможем сделать это под заказ.</p>
              </div>
              <dl className="facts">
                <div><dt>Цех</dt><dd>пгт. Яблоновский</dd></div>
                <div><dt>Материалы</dt><dd>ПВХ, эмаль, шпон, массив, фрезерованные фасады</dd></div>
                <div><dt>Заказчики</dt><dd>Частные интерьеры и мебельные производства</dd></div>
                <div><dt>Телефон</dt><dd><a href={PHONE_HREF}>{PHONE}</a></dd></div>
              </dl>
            </div>
          </section>

          <section className="band">
            <div className="wrap band-row">
              <div>
                <h2>Нужен расчёт?</h2>
                <p>Позвоните или оставьте заявку, обсудим материалы и стоимость.</p>
              </div>
              <button type="button" className="btn btn-light" onClick={() => navigate("production", "request")}>Оставить заявку</button>
            </div>
          </section>
        </>}

        {activePage === "materials" && (
          <section className="block page-first">
            <div className="wrap">
              <h1>Материалы</h1>
              <p className="lead">Выберите направление, чтобы посмотреть фасады из этого материала.</p>
              <ul className="material-list">
                {categories.map((c) => (
                  <li key={c.id}>
                    <button type="button" className="material-row" onClick={() => openCategory(c.id)}>
                      <span className="material-thumb"><Swatch tone={c.tone} variant={c.variant} /></span>
                      <span className="material-text"><strong>{c.title}</strong><span>{c.note}</span></span>
                      <ArrowRight size={18} className="material-arrow" />
                    </button>
                  </li>
                ))}
              </ul>

              <h2 className="subhead">Сравнение материалов</h2>
              <p className="muted">Общие ориентиры. Точные параметры и стоимость зависят от конкретного покрытия, конструкции и технологии, их уточняют при расчёте заказа.</p>
              <div className="table-wrap">
                <table className="table">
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
            </div>
          </section>
        )}

        {activePage === "catalog" && (
          <section className="block page-first">
            <div className="wrap">
              <h1>Каталог</h1>
              <p className="lead">Фасады по материалам, цвету и поверхности. Понравившиеся модели можно добавить в заявку.</p>

              <div className="tabs" role="group" aria-label="Материал">
                {["Все", ...categories.map((c) => c.id)].map((c) => {
                  const count = c === "Все" ? products.length : products.filter((p) => p.category === c).length;
                  return (
                    <button key={c} type="button" className={activeCategory === c ? "is-on" : ""} aria-pressed={activeCategory === c} onClick={() => setActiveCategory(c)}>
                      {c === "Фрезерованные фасады" ? "Фрезерованные" : c} <small>{count}</small>
                    </button>
                  );
                })}
              </div>

              <div className="filters">
                <label className="search">
                  <span className="sr-only">Поиск по названию или артикулу</span>
                  <Search size={18} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Название или артикул" />
                </label>
                <label>
                  <span className="sr-only">Стиль</span>
                  <select value={style} onChange={(e) => setStyle(e.target.value)}>
                    <option>Все стили</option><option>Современный</option><option>Классический</option>
                  </select>
                </label>
                <label>
                  <span className="sr-only">Поверхность</span>
                  <select value={surface} onChange={(e) => setSurface(e.target.value)}>
                    <option>Любая поверхность</option><option>Матовая</option><option>Глянцевая</option><option>Текстурная</option>
                  </select>
                </label>
                <label>
                  <span className="sr-only">Цвет</span>
                  <select value={color} onChange={(e) => setColor(e.target.value)}>
                    <option>Любой цвет</option>
                    {[...new Set(products.map((p) => p.color))].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <button type="button" className={"fav-filter" + (favoritesOnly ? " is-on" : "")} onClick={toggleFavoritesFilter} aria-pressed={favoritesOnly}>
                  <Heart size={16} fill={favoritesOnly ? "currentColor" : "none"} /> Избранное ({favoriteIds.length})
                </button>
              </div>

              <p className="count">
                Найдено: {filtered.length} {modelWord(filtered.length)}
                {filtersActive && <button type="button" className="linklike" onClick={resetFilters}>Сбросить фильтры</button>}
              </p>

              {filtered.length > 0
                ? <div className="product-grid">{filtered.map(renderCard)}</div>
                : (
                  <div className="empty">
                    <h2>{favoritesOnly ? "В избранном пока пусто" : "Ничего не найдено"}</h2>
                    <p>{favoritesOnly ? "Нажмите на сердечко у модели, чтобы сохранить её здесь." : "Попробуйте изменить поиск или фильтры."}</p>
                    <button type="button" className="btn btn-ghost" onClick={resetFilters}>{favoritesOnly ? "Показать весь каталог" : "Сбросить фильтры"}</button>
                  </div>
                )}

              <p className="note">Названия, артикулы и изображения в каталоге пока демонстрационные. Реальный ассортимент будет добавлен позже.</p>
            </div>
          </section>
        )}

        {activePage === "works" && (
          <section className="block page-first">
            <div className="wrap">
              <h1>Наши работы</h1>
              <div className="empty">
                <h2>Раздел пока пуст</h2>
                <p>Фотографии готовых фасадов появятся здесь позже. Если нужны примеры работ, спросите по телефону <a href={PHONE_HREF}>{PHONE}</a>.</p>
                <a className="btn btn-ghost" href="#/catalog">Перейти в каталог</a>
              </div>
            </div>
          </section>
        )}

        {activePage === "production" && <>
          <section className="block page-first">
            <div className="wrap about">
              <div>
                <h1>Производство</h1>
                <p>Мебельная фабрика «Элина» изготавливает мебельные фасады в собственном цехе в пгт. Яблоновский.</p>
                <p>Делаем фасады из ПВХ, эмали, шпона, массива дерева, а также фрезерованные фасады. Подробности по материалам, срокам и стоимости уточняйте при расчёте заказа.</p>
                <p><a className="btn btn-ghost" href={PHONE_HREF}>Позвонить: {PHONE}</a></p>
              </div>
              <dl className="facts">
                <div><dt>Цех</dt><dd>пгт. Яблоновский</dd></div>
                <div><dt>Материалы</dt><dd>ПВХ, эмаль, шпон, массив, фрезерованные фасады</dd></div>
                <div><dt>Для кого</dt><dd>Частные интерьеры и мебельные производства</dd></div>
              </dl>
            </div>
          </section>
          <RequestForm selectedProducts={selectedProducts} onRemoveSelected={removeProductFromRequest} />
        </>}

        {activePage === "privacy" && (
          <section className="block page-first">
            <div className="wrap prose">
              <h1>Политика конфиденциальности</h1>
              <p className="notice"><strong>Важно:</strong> это предварительный шаблон. Перед публикацией владелец сайта должен указать полное наименование оператора, адрес и контактный email, а также проверить текст с учётом фактического порядка обработки данных.</p>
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
              <p>Пока отправка заявок не подключена, форма не передаёт и не сохраняет введённые данные. Перед подключением отправки эту политику необходимо актуализировать.</p>
              <p><a className="btn btn-ghost" href="#/home">На главную</a></p>
            </div>
          </section>
        )}

        {activePage === "notfound" && (
          <section className="block page-first">
            <div className="wrap">
              <h1>Страница не найдена</h1>
              <p className="lead">Такой страницы нет или она была перенесена.</p>
              <a className="btn btn-primary" href="#/home">На главную</a>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <a className="brand" href="#/home"><strong>Элина</strong><span>мебельные фасады</span></a>
            <p>Производство мебельных фасадов в пгт. Яблоновский.</p>
          </div>
          <div>
            <h3>Разделы</h3>
            <ul>{NAV.map(([label, page]) => <li key={page}><a href={`#/${page}`}>{label}</a></li>)}</ul>
          </div>
          <div>
            <h3>Каталог</h3>
            <ul>{categories.map((c) => <li key={c.id}><button type="button" className="linklike" onClick={() => openCategory(c.id)}>{c.title}</button></li>)}</ul>
          </div>
          <div>
            <h3>Контакты</h3>
            <p><a className="footer-phone" href={PHONE_HREF}>{PHONE}</a></p>
            <p>Цех: пгт. Яблоновский</p>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© 2026 Мебельная фабрика «Элина»</span>
          <a href="#/privacy">Политика конфиденциальности</a>
        </div>
      </footer>

      <ProductModal product={selected} onClose={closeModal} onAdd={addProductToRequest} isAdded={selected ? selectedProductIds.includes(selected.id) : false} />
    </div>
  );
}

export default App;
