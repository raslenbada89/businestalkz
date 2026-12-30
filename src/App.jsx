
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000";

const images = {
  hero: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85",
  news: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85",
  startups: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85",
  opportunities: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=85",
  workspace: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85"
};

function App() {
  const [language, setLanguage] = useState("EN");
  const [modal, setModal] = useState("");
  const [page, setPage] = useState("home");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("bt_user")) || null;
    } catch {
      return null;
    }
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);

  // BUSINESS NEWS
  const [articles, setArticles] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState("");

  // STARTUPS
  const [startups, setStartups] = useState([]);
  const [startupsLoading, setStartupsLoading] = useState(true);
  const [startupsError, setStartupsError] = useState("");

  // OPPORTUNITIES
  const [opportunities, setOpportunities] = useState([]);
  const [opportunitiesLoading, setOpportunitiesLoading] = useState(true);
  const [opportunitiesError, setOpportunitiesError] = useState("");

  const [opportunityCategory, setOpportunityCategory] = useState("All");
  const [opportunityRegion, setOpportunityRegion] = useState("All");
  const [opportunitySearch, setOpportunitySearch] = useState("");

  // LOAD BUSINESS NEWS
  useEffect(() => {
    async function loadNews() {
      try {
        setNewsLoading(true);
        setNewsError("");

        const response = await fetch(`${API_URL}/api/news?limit=20`);

        if (!response.ok) {
          throw new Error("Could not load business news.");
        }

        const data = await response.json();

        setArticles(
          Array.isArray(data.articles) ? data.articles : []
        );
      } catch (error) {
        console.error("News loading error:", error);
        setNewsError("Unable to load news. Please try again.");
      } finally {
        setNewsLoading(false);
      }
    }

    loadNews();
  }, []);

  // LOAD STARTUPS
  useEffect(() => {
    async function loadStartups() {
      try {
        setStartupsLoading(true);
        setStartupsError("");

        const response = await fetch(
          `${API_URL}/api/news?category=Startups&limit=50`
        );

        if (!response.ok) {
          throw new Error("Could not load startups.");
        }

        const data = await response.json();

        setStartups(
          Array.isArray(data.articles) ? data.articles : []
        );
      } catch (error) {
        console.error("Startups loading error:", error);
        setStartupsError("Unable to load startups. Please try again.");
      } finally {
        setStartupsLoading(false);
      }
    }

    loadStartups();
  }, []);

  // LOAD GLOBAL OPPORTUNITIES
  useEffect(() => {
    async function loadOpportunities() {
      try {
        setOpportunitiesLoading(true);
        setOpportunitiesError("");

        const response = await fetch(
          `${API_URL}/api/opportunities?limit=100`
        );

        if (!response.ok) {
          throw new Error("Could not load opportunities.");
        }

        const data = await response.json();

        setOpportunities(
          Array.isArray(data.opportunities)
            ? data.opportunities
            : []
        );
      } catch (error) {
        console.error("Opportunities loading error:", error);
        setOpportunitiesError(
          "Unable to load opportunities. Please try again."
        );
      } finally {
        setOpportunitiesLoading(false);
      }
    }

    loadOpportunities();
  }, []);

  const translations = {
    EN: {
      home: "Home",
      news: "Business News",
      startups: "Startups",
      opportunities: "Opportunities",
      community: "Community",
      login: "Log In",
      signup: "Create Account",
      heroSmall: "YOUR GATEWAY TO THE BUSINESS WORLD",
      heroTitle: "Discover Ideas. Explore Opportunities. Build the Future.",
      heroText: "Explore companies, discover innovative startups and find opportunities to turn your ideas into reality.",
      explore: "Explore Now",
      discover: "Discover Our Ecosystem",
      discoverText: "Everything you need to stay informed, get inspired and take your next business step.",
      newsTitle: "Business News",
      newsText: "Stay updated with the latest business stories and trends.",
      startupTitle: "Discover Startups",
      startupText: "Meet innovative startups and explore new ideas.",
      opportunityTitle: "Find Opportunities",
      opportunityText: "Discover opportunities to learn, grow and connect.",
      communityTitle: "Join Our Community",
      communityText: "Share your ideas, participate in discussions and connect with people who are building the future.",
      join: "Join the Community",
      footer: "Ideas connect us. Opportunities move us forward.",
      logout: "Log Out",
      dashboard: "My Dashboard",
      dashboardTag: "YOUR PERSONAL WORKSPACE",
      dashboardTitle: "Welcome back",
      dashboardText: "Your ideas, saved content and business activities — all in one place.",
      backHome: "Back to Home",
      profile: "My Profile",
      profileText: "Manage your personal account information.",
      saved: "Saved Articles",
      savedText: "Access your favorite business stories.",
      myStartups: "My Startups",
      myStartupsText: "Manage your startup submissions.",
      discussions: "Community Discussions",
      discussionsText: "Connect and exchange ideas with members.",
      suggestions: "My Suggestions",
      suggestionsText: "Share your ideas with BusinesTalkz.",
      activity: "My Activity",
      activityText: "Follow your activity on the platform.",
      accountInfo: "Account Information",
      fullName: "Full Name",
      email: "Email Address",
      accountRole: "Account Type",
      member: "Member",
      close: "Close",
      overview: "Overview",
      workspace: "My Workspace",
      quickActions: "Quick Actions",
      recentActivity: "Recent Activity",
      explorePlatform: "Explore the platform",
      submitStartup: "Submit a Startup",
      shareIdea: "Share an Idea",
      browseOpportunities: "Browse Opportunities",
      totalSaved: "Saved Articles",
      myProjects: "My Startups",
      communityLabel: "Community",
      activeMember: "ACTIVE MEMBER",
      noActivity: "Your latest activity will appear here.",
      comingSoon: "This feature will be available in the next development stage.",
      readArticle: "Read full article",
      latestUpdates: "LATEST UPDATES",
      latestNews: "LATEST NEWS",
      loadingNews: "Loading the latest business news...",
      noNews: "No articles available yet.",
      newsError: "Unable to load news. Please try again.",

      opportunityEyebrow: "GLOBAL · AFRICA · WORLDWIDE",
      opportunityLive: "GLOBAL OPPORTUNITIES",
      opportunitySearch: "Search opportunities...",
      allRegions: "All regions",
      allCategories: "All categories",
      africa: "Africa",
      global: "Global",
      europe: "Europe",
      opportunityLoading: "Discovering opportunities around the world...",
      opportunityEmpty: "No opportunities found.",
      opportunityError: "Unable to load opportunities. Please try again.",
      opportunityCount: "opportunities available",
      deadline: "Deadline",
      noDeadline: "Check official website",
      viewOpportunity: "View opportunity",
      opportunitySource: "Source",
      resetFilters: "Reset filters"
    },

    FR: {
      home: "Accueil",
      news: "Actualités",
      startups: "Startups",
      opportunities: "Opportunités",
      community: "Communauté",
      login: "Connexion",
      signup: "Créer un compte",
      heroSmall: "VOTRE PASSERELLE VERS LE MONDE DES AFFAIRES",
      heroTitle: "Découvrez des idées. Explorez des opportunités. Construisez l'avenir.",
      heroText: "Explorez les entreprises, découvrez les startups innovantes et trouvez des opportunités pour concrétiser vos idées.",
      explore: "Explorer",
      discover: "Découvrez notre écosystème",
      discoverText: "Tout ce dont vous avez besoin pour rester informé, trouver l'inspiration et avancer.",
      newsTitle: "Actualités Business",
      newsText: "Suivez les dernières actualités et tendances économiques.",
      startupTitle: "Découvrir les Startups",
      startupText: "Rencontrez des startups innovantes et explorez de nouvelles idées.",
      opportunityTitle: "Trouver des opportunités",
      opportunityText: "Découvrez des opportunités pour apprendre et évoluer.",
      communityTitle: "Rejoignez notre communauté",
      communityText: "Partagez vos idées, participez aux discussions et connectez-vous avec des personnes ambitieuses.",
      join: "Rejoindre la communauté",
      footer: "Les idées nous connectent. Les opportunités nous font avancer.",
      logout: "Déconnexion",
      dashboard: "Mon espace",
      dashboardTag: "VOTRE ESPACE PERSONNEL",
      dashboardTitle: "Bon retour",
      dashboardText: "Vos idées, vos contenus enregistrés et vos activités au même endroit.",
      backHome: "Retour à l'accueil",
      profile: "Mon profil",
      profileText: "Gérez les informations de votre compte.",
      saved: "Articles enregistrés",
      savedText: "Retrouvez vos articles favoris.",
      myStartups: "Mes startups",
      myStartupsText: "Gérez vos propositions de startups.",
      discussions: "Discussions communautaires",
      discussionsText: "Échangez des idées avec les membres.",
      suggestions: "Mes suggestions",
      suggestionsText: "Partagez vos idées avec BusinesTalkz.",
      activity: "Mon activité",
      activityText: "Suivez votre activité sur la plateforme.",
      accountInfo: "Informations du compte",
      fullName: "Nom complet",
      email: "Adresse e-mail",
      accountRole: "Type de compte",
      member: "Membre",
      close: "Fermer",
      overview: "Vue d'ensemble",
      workspace: "Mon espace",
      quickActions: "Actions rapides",
      recentActivity: "Activité récente",
      explorePlatform: "Explorez la plateforme",
      submitStartup: "Proposer une startup",
      shareIdea: "Partager une idée",
      browseOpportunities: "Voir les opportunités",
      totalSaved: "Articles enregistrés",
      myProjects: "Mes startups",
      communityLabel: "Communauté",
      activeMember: "MEMBRE ACTIF",
      noActivity: "Vos dernières activités apparaîtront ici.",
      comingSoon: "Cette fonctionnalité sera disponible dans la prochaine étape.",
      readArticle: "Lire l'article complet",
      latestUpdates: "DERNIÈRES MISES À JOUR",
      latestNews: "DERNIÈRES ACTUALITÉS",
      loadingNews: "Chargement des actualités...",
      noNews: "Aucun article disponible pour le moment.",
      newsError: "Impossible de charger les actualités.",

      opportunityEyebrow: "MONDE · AFRIQUE · INTERNATIONAL",
      opportunityLive: "OPPORTUNITÉS INTERNATIONALES",
      opportunitySearch: "Rechercher une opportunité...",
      allRegions: "Toutes les régions",
      allCategories: "Toutes les catégories",
      africa: "Afrique",
      global: "International",
      europe: "Europe",
      opportunityLoading: "Recherche des opportunités dans le monde...",
      opportunityEmpty: "Aucune opportunité trouvée.",
      opportunityError: "Impossible de charger les opportunités.",
      opportunityCount: "opportunités disponibles",
      deadline: "Date limite",
      noDeadline: "Consultez le site officiel",
      viewOpportunity: "Voir l'opportunité",
      opportunitySource: "Source",
      resetFilters: "Réinitialiser les filtres"
    },

    AR: {
      home: "الرئيسية",
      news: "أخبار الأعمال",
      startups: "الشركات الناشئة",
      opportunities: "الفرص",
      community: "المجتمع",
      login: "تسجيل الدخول",
      signup: "إنشاء حساب",
      heroSmall: "بوابتك إلى عالم الأعمال",
      heroTitle: "اكتشف الأفكار. استكشف الفرص. ابنِ المستقبل.",
      heroText: "اكتشف الشركات والمشاريع الناشئة والفرص الجديدة لتحويل أفكارك إلى واقع.",
      explore: "اكتشف الآن",
      discover: "اكتشف عالمنا",
      discoverText: "كل ما تحتاجه لتبقى على اطلاع وتجد الإلهام وتتقدم نحو أهدافك.",
      newsTitle: "أخبار الأعمال",
      newsText: "تابع آخر أخبار الأعمال والاتجاهات.",
      startupTitle: "اكتشف الشركات الناشئة",
      startupText: "تعرف على المشاريع المبتكرة والأفكار الجديدة.",
      opportunityTitle: "اكتشف الفرص",
      opportunityText: "اكتشف فرص التعلم والتطور والتواصل.",
      communityTitle: "انضم إلى مجتمعنا",
      communityText: "شارك أفكارك وشارك في النقاشات وتواصل مع الآخرين.",
      join: "انضم إلى المجتمع",
      footer: "الأفكار تجمعنا والفرص تدفعنا إلى الأمام.",
      logout: "تسجيل الخروج",
      dashboard: "لوحة التحكم",
      dashboardTag: "مساحتك الشخصية",
      dashboardTitle: "مرحباً بعودتك",
      dashboardText: "أفكارك ومقالاتك وأنشطتك في مكان واحد.",
      backHome: "العودة للرئيسية",
      profile: "ملفي الشخصي",
      profileText: "أدر معلومات حسابك الشخصية.",
      saved: "المقالات المحفوظة",
      savedText: "ارجع إلى مقالاتك المفضلة.",
      myStartups: "مشاريعي الناشئة",
      myStartupsText: "أدر مشاركات مشاريعك.",
      discussions: "نقاشات المجتمع",
      discussionsText: "تبادل الأفكار مع أعضاء المجتمع.",
      suggestions: "اقتراحاتي",
      suggestionsText: "شارك أفكارك مع BusinesTalkz.",
      activity: "نشاطي",
      activityText: "تابع نشاطك على المنصة.",
      accountInfo: "معلومات الحساب",
      fullName: "الاسم الكامل",
      email: "البريد الإلكتروني",
      accountRole: "نوع الحساب",
      member: "عضو",
      close: "إغلاق",
      overview: "نظرة عامة",
      workspace: "مساحتي",
      quickActions: "إجراءات سريعة",
      recentActivity: "النشاط الأخير",
      explorePlatform: "اكتشف المنصة",
      submitStartup: "أضف مشروعك",
      shareIdea: "شارك فكرة",
      browseOpportunities: "اكتشف الفرص",
      totalSaved: "المقالات المحفوظة",
      myProjects: "مشاريعي",
      communityLabel: "المجتمع",
      activeMember: "عضو نشط",
      noActivity: "سيظهر نشاطك الأخير هنا.",
      comingSoon: "ستتوفر هذه الميزة في المرحلة القادمة.",
      readArticle: "اقرأ المقال كاملاً",
      latestUpdates: "آخر التحديثات",
      latestNews: "آخر الأخبار",
      loadingNews: "جاري تحميل الأخبار...",
      noNews: "لا توجد مقالات متاحة حالياً.",
      newsError: "تعذر تحميل الأخبار.",

      opportunityEyebrow: "العالم · إفريقيا · دولياً",
      opportunityLive: "فرص عالمية",
      opportunitySearch: "ابحث عن فرصة...",
      allRegions: "كل المناطق",
      allCategories: "كل التصنيفات",
      africa: "إفريقيا",
      global: "العالم",
      europe: "أوروبا",
      opportunityLoading: "جاري البحث عن الفرص حول العالم...",
      opportunityEmpty: "لا توجد فرص مطابقة حالياً.",
      opportunityError: "تعذر تحميل الفرص.",
      opportunityCount: "فرصة متاحة",
      deadline: "آخر أجل",
      noDeadline: "تحقق من الموقع الرسمي",
      viewOpportunity: "عرض الفرصة",
      opportunitySource: "المصدر",
      resetFilters: "إعادة ضبط الفلاتر"
    }
  };

  const t = translations[language];

  const opportunityCategories = [
    "Scholarships",
    "Internships",
    "Grants",
    "Fellowships",
    "Competitions",
    "Accelerators",
    "Youth Programs",
    "General"
  ];

  const categoryLabels = {
    Scholarships: {
      EN: "Scholarships",
      FR: "Bourses",
      AR: "منح دراسية"
    },
    Internships: {
      EN: "Internships",
      FR: "Stages",
      AR: "تربصات"
    },
    Grants: {
      EN: "Grants",
      FR: "Financements",
      AR: "تمويل"
    },
    Fellowships: {
      EN: "Fellowships",
      FR: "Bourses de recherche",
      AR: "زمالات"
    },
    Competitions: {
      EN: "Competitions",
      FR: "Concours",
      AR: "مسابقات"
    },
    Accelerators: {
      EN: "Accelerators",
      FR: "Accélérateurs",
      AR: "برامج تسريع"
    },
    "Youth Programs": {
      EN: "Youth Programs",
      FR: "Programmes jeunesse",
      AR: "برامج الشباب"
    },
    General: {
      EN: "Other Opportunities",
      FR: "Autres opportunités",
      AR: "فرص أخرى"
    }
  };

  const filteredOpportunities = opportunities.filter((item) => {
    const matchesCategory =
      opportunityCategory === "All" ||
      item.category === opportunityCategory;

    const matchesRegion =
      opportunityRegion === "All" ||
      item.region === opportunityRegion;

    const search = opportunitySearch.trim().toLowerCase();

    const searchableText = [
      item.title,
      item.description,
      item.provider,
      item.source_name,
      item.location,
      item.category,
      item.region
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      !search || searchableText.includes(search);

    return matchesCategory && matchesRegion && matchesSearch;
  });

  async function handleAuth(e, type) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = new FormData(e.currentTarget);

    const data = type === "signup"
      ? {
          name: form.get("name").trim(),
          email: form.get("email").trim(),
          password: form.get("password")
        }
      : {
          email: form.get("email").trim(),
          password: form.get("password")
        };

    try {
      const response = await fetch(
        `${API_URL}/api/auth/${type === "signup" ? "register" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Authentication failed.");
      }

      sessionStorage.setItem("bt_token", result.token);
      sessionStorage.setItem("bt_user", JSON.stringify(result.user));

      setUser(result.user);
      setPage("home");
      setModal("");
      setMessage(
        type === "signup"
          ? "Your account has been created successfully!"
          : "You are now logged in!"
      );
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    sessionStorage.removeItem("bt_token");
    sessionStorage.removeItem("bt_user");
    setUser(null);
    setPage("home");
    setProfileMenu(false);
    setMessage("You have logged out.");
  }

  function openDashboard() {
    setPage("dashboard");
    setProfileMenu(false);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openSection(action) {
    if (action === "profile") {
      setModal("profile");
      return;
    }

    setMessage(t.comingSoon);
  }

  function resetOpportunityFilters() {
    setOpportunityCategory("All");
    setOpportunityRegion("All");
    setOpportunitySearch("");
  }

  const dashboardCards = [
    {
      icon: "↗",
      image: images.news,
      title: t.saved,
      text: t.savedText,
      action: "saved",
      tag: "READ & DISCOVER"
    },
    {
      icon: "✳",
      image: images.startups,
      title: t.myStartups,
      text: t.myStartupsText,
      action: "startups",
      tag: "BUILD SOMETHING"
    },
    {
      icon: "◎",
      image: images.opportunities,
      title: t.discussions,
      text: t.discussionsText,
      action: "discussions",
      tag: "CONNECT"
    },
    {
      icon: "✦",
      image: images.workspace,
      title: t.suggestions,
      text: t.suggestionsText,
      action: "suggestions",
      tag: "YOUR IDEAS"
    }
  ];

  return (
    <div className="app" dir={language === "AR" ? "rtl" : "ltr"}>

      <header className="navbar">
        <a className="logo" href="#home" onClick={() => setPage("home")}>
          Busines<span>Talkz.</span>
        </a>

        <nav className="nav-links">
          <a className={page === "home" ? "active" : ""} href="#home" onClick={() => setPage("home")}>{t.home}</a>
          <a href="#news" onClick={() => setPage("home")}>{t.news}</a>
          <a href="#startups" onClick={() => setPage("home")}>{t.startups}</a>
          <a href="#opportunities" onClick={() => setPage("home")}>{t.opportunities}</a>
          <a href="#community" onClick={() => setPage("home")}>{t.community}</a>
        </nav>

        <div className="nav-actions">
          <select
            className="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select language"
          >
            <option value="EN">EN</option>
            <option value="FR">FR</option>
            <option value="AR">AR</option>
          </select>

          {user ? (
            <div className="profile-menu-wrap">
              <button
                className="profile-trigger"
                onClick={() => setProfileMenu(!profileMenu)}
              >
                <span className="nav-avatar">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
                <span className="nav-user-name">{user.name}</span>
                <span className="profile-chevron">⌄</span>
              </button>

              {profileMenu && (
                <div className="profile-dropdown">
                  <div className="dropdown-user">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <button onClick={openDashboard}>
                    ▦　{t.dashboard}
                  </button>

                  <button
                    onClick={() => {
                      setModal("profile");
                      setProfileMenu(false);
                    }}
                  >
                    ♙　{t.profile}
                  </button>

                  <button className="dropdown-logout" onClick={logout}>
                    ↪　{t.logout}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button className="btn-login" onClick={() => setModal("login")}>
                {t.login}
              </button>

              <button
                className="btn-primary nav-signup"
                onClick={() => setModal("signup")}
              >
                {t.signup}
              </button>
            </>
          )}
        </div>
      </header>

      {message && (
        <div className="notice">
          <span>{message}</span>
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <main>
        {page === "home" && (
          <>
            <section className="hero" id="home">
              <div className="hero-content">
                <span className="eyebrow">{t.heroSmall}</span>

                <h1>{t.heroTitle}</h1>

                <p>{t.heroText}</p>

                <div className="hero-buttons">
                  <a href="#startups" className="btn-primary">
                    {t.explore} <span>↗</span>
                  </a>

                  <a href="#community" className="btn-light">
                    {t.community} <span>→</span>
                  </a>
                </div>

                <div className="hero-proof">
                  <span className="proof-dot"></span>
                  IDEAS · PEOPLE · OPPORTUNITIES
                </div>
              </div>

              <div className="hero-visual">
                <img src={images.hero} alt="Business team collaborating" />

                <div className="hero-image-shade"></div>

                <div className="hero-image-caption">
                  <span>THE NEXT BIG IDEA STARTS HERE</span>
                  <strong>Think bigger.<br />Build smarter.</strong>
                </div>

                <div className="floating-note note-one">✦ New ideas</div>
                <div className="floating-note note-two">↗ New opportunities</div>
              </div>
            </section>

            <section className="intro-section">
              <div>
                <span className="section-tag">EXPLORE · CONNECT · GROW</span>
                <h2>{t.discover}</h2>
              </div>

              <p>{t.discoverText}</p>
            </section>

            {/* BUSINESS NEWS */}
            <section className="live-news-section" id="news">
              <div className="live-news-heading">
                <div>
                  <span className="section-tag">{t.latestUpdates}</span>
                  <h2>{t.newsTitle}</h2>
                  <p>{t.newsText}</p>
                </div>

                <span className="news-live-label">
                  <span></span>
                  {t.latestNews}
                </span>
              </div>

              {newsLoading && (
                <p className="news-status">{t.loadingNews}</p>
              )}

              {newsError && (
                <p className="news-status">{t.newsError}</p>
              )}

              {!newsLoading && !newsError && articles.length === 0 && (
                <p className="news-status">{t.noNews}</p>
              )}

              {!newsLoading && !newsError && articles.length > 0 && (
                <div className="live-news-grid">
                  {articles.map((article) => (
                    <article className="live-news-card" key={article.id}>
                      <div className="live-news-image">
                        <img
                          src={article.image_url || images.news}
                          alt={article.title_en || "Business news"}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = images.news;
                          }}
                        />

                        <span className="live-news-category">
                          {article.category || "Business"}
                        </span>
                      </div>

                      <div className="live-news-content">
                        <span className="live-news-source">
                          {article.source_name || "BusinesTalkz"}
                        </span>

                        <h3>
                          {language === "FR"
                            ? article.title_fr || article.title_en
                            : language === "AR"
                            ? article.title_ar || article.title_en
                            : article.title_en}
                        </h3>

                        <p>
                          {language === "FR"
                            ? article.summary_fr || article.summary_en
                            : language === "AR"
                            ? article.summary_ar || article.summary_en
                            : article.summary_en}
                        </p>

                        {article.source_url && (
                          <a
                            href={article.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {t.readArticle} ↗
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* STARTUPS */}
            <section
              className="live-news-section startup-news-section"
              id="startups"
            >
              <div className="live-news-heading">
                <div>
                  <span className="section-tag">{t.latestUpdates}</span>
                  <h2>{t.startupTitle}</h2>
                  <p>{t.startupText}</p>
                </div>

                <span className="news-live-label">
                  <span></span>
                  {t.startups}
                </span>
              </div>

              {startupsLoading && (
                <p className="news-status">{t.loadingNews}</p>
              )}

              {startupsError && (
                <p className="news-status">{t.newsError}</p>
              )}

              {!startupsLoading && !startupsError && startups.length === 0 && (
                <p className="news-status">{t.noNews}</p>
              )}

              {!startupsLoading && !startupsError && startups.length > 0 && (
                <div className="live-news-grid">
                  {startups.map((startup) => (
                    <article className="live-news-card" key={startup.id}>
                      <div className="live-news-image">
                        <img
                          src={startup.image_url || images.startups}
                          alt={startup.title_en || "Startup"}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = images.startups;
                          }}
                        />

                        <span className="live-news-category">
                          {startup.category || "Startups"}
                        </span>
                      </div>

                      <div className="live-news-content">
                        <span className="live-news-source">
                          {startup.source_name || "BusinesTalkz"}
                        </span>

                        <h3>
                          {language === "FR"
                            ? startup.title_fr || startup.title_en
                            : language === "AR"
                            ? startup.title_ar || startup.title_en
                            : startup.title_en}
                        </h3>

                        {(startup.summary_en ||
                          startup.summary_fr ||
                          startup.summary_ar) && (
                          <p>
                            {language === "FR"
                              ? startup.summary_fr || startup.summary_en
                              : language === "AR"
                              ? startup.summary_ar || startup.summary_en
                              : startup.summary_en}
                          </p>
                        )}

                        {startup.published_at && (
                          <span className="live-news-source">
                            {new Date(startup.published_at).toLocaleDateString(
                              language === "FR"
                                ? "fr-FR"
                                : language === "AR"
                                ? "ar"
                                : "en-US"
                            )}
                          </span>
                        )}

                        {startup.source_url && (
                          <a
                            href={startup.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {t.readArticle} ↗
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* GLOBAL OPPORTUNITIES */}
            <section
              className="live-news-section opportunities-section"
              id="opportunities"
            >
              <div className="live-news-heading">
                <div>
                  <span className="section-tag">
                    {t.opportunityEyebrow}
                  </span>

                  <h2>{t.opportunityTitle}</h2>

                  <p>{t.opportunityText}</p>
                </div>

                <span className="news-live-label">
                  <span></span>
                  {t.opportunityLive}
                </span>
              </div>

              {/* OPPORTUNITY FILTERS */}
              <div
                className="opportunities-controls"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  margin: "25px 0",
                  alignItems: "center"
                }}
              >
                <input
                  type="search"
                  value={opportunitySearch}
                  onChange={(e) => setOpportunitySearch(e.target.value)}
                  placeholder={t.opportunitySearch}
                  aria-label={t.opportunitySearch}
                  style={{
                    flex: "2 1 240px",
                    minWidth: "180px",
                    padding: "14px 16px",
                    border: "1px solid #dedede",
                    borderRadius: "10px",
                    fontSize: "14px"
                  }}
                />

                <select
                  value={opportunityRegion}
                  onChange={(e) => setOpportunityRegion(e.target.value)}
                  aria-label={t.allRegions}
                  style={{
                    flex: "1 1 160px",
                    padding: "14px",
                    border: "1px solid #dedede",
                    borderRadius: "10px",
                    background: "#fff",
                    fontSize: "14px"
                  }}
                >
                  <option value="All">{t.allRegions}</option>
                  <option value="Africa">{t.africa}</option>
                  <option value="Global">{t.global}</option>
                  <option value="Europe">{t.europe}</option>
                </select>

                <select
                  value={opportunityCategory}
                  onChange={(e) => setOpportunityCategory(e.target.value)}
                  aria-label={t.allCategories}
                  style={{
                    flex: "1 1 180px",
                    padding: "14px",
                    border: "1px solid #dedede",
                    borderRadius: "10px",
                    background: "#fff",
                    fontSize: "14px"
                  }}
                >
                  <option value="All">{t.allCategories}</option>

                  {opportunityCategories.map((category) => (
                    <option key={category} value={category}>
                      {categoryLabels[category]?.[language] || category}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={resetOpportunityFilters}
                  className="btn-login"
                >
                  {t.resetFilters}
                </button>
              </div>

              <div
                style={{
                  marginBottom: "20px",
                  fontSize: "14px",
                  color: "#777"
                }}
              >
                {filteredOpportunities.length} {t.opportunityCount}
              </div>

              {opportunitiesLoading && (
                <p className="news-status">
                  {t.opportunityLoading}
                </p>
              )}

              {opportunitiesError && (
                <p className="news-status">
                  {t.opportunityError}
                </p>
              )}

              {!opportunitiesLoading &&
                !opportunitiesError &&
                filteredOpportunities.length === 0 && (
                  <p className="news-status">
                    {t.opportunityEmpty}
                  </p>
                )}

              {!opportunitiesLoading &&
                !opportunitiesError &&
                filteredOpportunities.length > 0 && (
                  <div className="live-news-grid">
                    {filteredOpportunities.map((item) => (
                      <article
                        className="live-news-card opportunity-card"
                        key={item.id}
                      >
                        <div className="live-news-image">
                          <img
                            src={item.image_url || images.opportunities}
                            alt={item.title || "Opportunity"}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = images.opportunities;
                            }}
                          />

                          <span className="live-news-category">
                            {categoryLabels[item.category]?.[language] ||
                              item.category ||
                              t.opportunities}
                          </span>
                        </div>

                        <div className="live-news-content">
                          <span className="live-news-source">
                            {item.source_name ||
                              item.provider ||
                              "BusinesTalkz"}
                          </span>

                          <h3>{item.title}</h3>

                          {item.description && (
                            <p>{item.description}</p>
                          )}

                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "12px",
                              margin: "14px 0",
                              fontSize: "12px",
                              color: "#777"
                            }}
                          >
                            {item.region && (
                              <span>
                                🌍 {item.region === "Africa"
                                  ? t.africa
                                  : item.region === "Europe"
                                  ? t.europe
                                  : t.global}
                              </span>
                            )}

                            {item.location && (
                              <span>📍 {item.location}</span>
                            )}
                          </div>

                          <div
                            style={{
                              fontSize: "12px",
                              color: "#777",
                              marginBottom: "15px"
                            }}
                          >
                            <strong>{t.deadline}: </strong>

                            {item.deadline
                              ? new Date(
                                  `${String(item.deadline).slice(0, 10)}T12:00:00`
                                ).toLocaleDateString(
                                  language === "FR"
                                    ? "fr-FR"
                                    : language === "AR"
                                    ? "ar"
                                    : "en-US"
                                )
                              : t.noDeadline}
                          </div>

                          {item.source_url && (
                            <a
                              href={item.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {t.viewOpportunity} ↗
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
            </section>

            {/* COMMUNITY */}
            <section className="community-section" id="community">
              <div className="community-content">
                <span className="section-tag">THE POWER OF CONNECTION</span>

                <h2>{t.communityTitle}</h2>

                <p>{t.communityText}</p>

                <button
                  className="btn-dark"
                  onClick={() => setModal(user ? "community" : "signup")}
                >
                  {t.join} <span>↗</span>
                </button>
              </div>

              <div className="community-photo">
                <img
                  src={images.opportunities}
                  alt="People connecting and sharing ideas"
                />

                <div className="community-photo-label">
                  IDEAS BRING US TOGETHER.
                </div>
              </div>
            </section>
          </>
        )}

        {/* DASHBOARD */}
        {page === "dashboard" && user && (
          <section className="dashboard-layout">
            <aside className="dashboard-sidebar">
              <div className="sidebar-heading">YOUR SPACE</div>

              <button
                className="sidebar-link selected"
                onClick={() => setPage("dashboard")}
              >
                ▦ <span>{t.overview}</span>
              </button>

              <button
                className="sidebar-link"
                onClick={() => openSection("profile")}
              >
                ♙ <span>{t.profile}</span>
              </button>

              <button
                className="sidebar-link"
                onClick={() => openSection("saved")}
              >
                ▤ <span>{t.saved}</span>
              </button>

              <button
                className="sidebar-link"
                onClick={() => openSection("startups")}
              >
                ✳ <span>{t.myStartups}</span>
              </button>

              <button
                className="sidebar-link"
                onClick={() => openSection("discussions")}
              >
                ◌ <span>{t.discussions}</span>
              </button>

              <div className="sidebar-bottom">
                <div className="sidebar-mini-profile">
                  <span className="nav-avatar">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>

                  <div>
                    <strong>{user.name}</strong>
                    <small>{t.member}</small>
                  </div>
                </div>

                <button className="sidebar-logout" onClick={logout}>
                  ↪ {t.logout}
                </button>
              </div>
            </aside>

            <div className="dashboard-main">
              <div className="dashboard-topline">
                <div>
                  <span className="section-tag">{t.dashboardTag}</span>
                  <h1>{t.dashboardTitle}, {user.name}.</h1>
                  <p>{t.dashboardText}</p>
                </div>

                <button
                  className="dashboard-home-btn"
                  onClick={() => setPage("home")}
                >
                  ← {t.backHome}
                </button>
              </div>

              <div className="dashboard-hero">
                <img
                  src={images.workspace}
                  alt="Modern business workspace"
                />

                <div className="dashboard-hero-overlay"></div>

                <div className="dashboard-hero-content">
                  <span>{t.activeMember}</span>
                  <h2>{t.explorePlatform}</h2>
                  <p>Discover. Connect. Create what comes next.</p>

                  <button onClick={() => setPage("home")}>
                    {t.explore} ↗
                  </button>
                </div>

                <div className="dashboard-hero-mark">
                  BT<span>.</span>
                </div>
              </div>

              <div className="dashboard-stats">
                <div className="stat-card">
                  <span className="stat-icon coral">▤</span>

                  <div>
                    <small>{t.totalSaved}</small>
                    <strong>—</strong>
                  </div>

                  <span className="stat-note">Your library</span>
                </div>

                <div className="stat-card">
                  <span className="stat-icon yellow">✳</span>

                  <div>
                    <small>{t.myProjects}</small>
                    <strong>—</strong>
                  </div>

                  <span className="stat-note">Your projects</span>
                </div>

                <div className="stat-card">
                  <span className="stat-icon dark">◌</span>

                  <div>
                    <small>{t.communityLabel}</small>
                    <strong>{t.member}</strong>
                  </div>

                  <span className="stat-note">Connected</span>
                </div>
              </div>

              <div className="dashboard-section-heading">
                <div>
                  <span className="section-tag">YOUR PERSONAL SPACE</span>
                  <h2>{t.workspace}</h2>
                </div>

                <span className="dashboard-section-count">01 — 04</span>
              </div>

              <div className="workspace-grid">
                {dashboardCards.map((card, index) => (
                  <button
                    className="workspace-card"
                    type="button"
                    key={card.action}
                    onClick={() => openSection(card.action)}
                  >
                    <div className="workspace-image">
                      <img src={card.image} alt="" />
                      <span className="workspace-number">0{index + 1}</span>
                      <span className="workspace-arrow">↗</span>
                    </div>

                    <div className="workspace-card-content">
                      <span className="workspace-tag">{card.tag}</span>
                      <h3>{card.title}</h3>
                      <p>{card.text}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="dashboard-bottom-grid">
                <div className="quick-actions-panel">
                  <span className="section-tag">{t.quickActions}</span>

                  <button onClick={() => setMessage(t.comingSoon)}>
                    ＋ {t.submitStartup}
                  </button>

                  <button onClick={() => setMessage(t.comingSoon)}>
                    ✦ {t.shareIdea}
                  </button>

                  <button
                    onClick={() => {
                      setPage("home");
                      setTimeout(() => {
                        document
                          .getElementById("opportunities")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }, 100);
                    }}
                  >
                    ↗ {t.browseOpportunities}
                  </button>
                </div>

                <div className="activity-panel">
                  <span className="section-tag">{t.recentActivity}</span>

                  <div className="activity-empty">
                    <span>◷</span>
                    <p>{t.noActivity}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* FOOTER */}
      {page === "home" && (
        <footer className="footer">
          <a className="logo footer-logo" href="#home">
            Busines<span>Talkz.</span>
          </a>

          <p>{t.footer}</p>

          <span>© 2026 BusinesTalkz. All rights reserved.</span>
        </footer>
      )}

      {/* MODALS */}
      {modal && (
        <div
          className="modal-overlay"
          onClick={() => !loading && setModal("")}
        >
          <div
            className="auth-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-modal"
              onClick={() => !loading && setModal("")}
              disabled={loading}
            >
              ×
            </button>

            {["login", "signup"].includes(modal) && (
              <>
                <span className="section-tag">
                  {modal === "login" ? "WELCOME BACK" : "BECOME A MEMBER"}
                </span>

                <h2>
                  {modal === "login"
                    ? "Log in to BusinesTalkz"
                    : "Create your account"}
                </h2>

                <p className="modal-description">
                  {modal === "login"
                    ? "Continue exploring ideas and opportunities."
                    : "Join the BusinesTalkz community."}
                </p>

                <form onSubmit={(e) => handleAuth(e, modal)}>
                  {modal === "signup" && (
                    <>
                      <label>Full name</label>

                      <input
                        name="name"
                        type="text"
                        placeholder="Your full name"
                        required
                        minLength={2}
                      />
                    </>
                  )}

                  <label>Email address</label>

                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                  />

                  <label>Password</label>

                  <input
                    name="password"
                    type="password"
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                  />

                  <button
                    className="btn-primary form-submit"
                    type="submit"
                    disabled={loading}
                  >
                    {loading
                      ? "Please wait..."
                      : modal === "login"
                      ? "Log In"
                      : "Create Account"}
                  </button>
                </form>

                <p className="switch-auth">
                  {modal === "login"
                    ? "Don't have an account?"
                    : "Already have an account?"}

                  <button
                    type="button"
                    onClick={() =>
                      !loading &&
                      setModal(
                        modal === "login" ? "signup" : "login"
                      )
                    }
                  >
                    {modal === "login" ? " Create one" : " Log in"}
                  </button>
                </p>
              </>
            )}

            {modal === "community" && (
              <>
                <span className="section-tag">COMMUNITY</span>

                <h2>Welcome, {user?.name}!</h2>

                <p className="modal-description">
                  Your community area is the next feature we will build.
                </p>

                <button
                  className="btn-primary form-submit"
                  onClick={() => setModal("")}
                >
                  Continue
                </button>
              </>
            )}

            {modal === "profile" && user && (
              <>
                <span className="section-tag">{t.dashboardTag}</span>

                <h2>{t.accountInfo}</h2>

                <div className="profile-details">
                  <div>
                    <span>{t.fullName}</span>
                    <strong>{user.name}</strong>
                  </div>

                  <div>
                    <span>{t.email}</span>
                    <strong>{user.email}</strong>
                  </div>

                  <div>
                    <span>{t.accountRole}</span>
                    <strong>{user.role || "member"}</strong>
                  </div>
                </div>

                <button
                  className="btn-primary form-submit"
                  onClick={() => setModal("")}
                >
                  {t.close}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
