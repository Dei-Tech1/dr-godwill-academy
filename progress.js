/* =========================================
   DR. GODWILL — FUTURE SURGEON ACADEMY
   Student Progression & Reward System
   Developed by GODZYA GROUP
   ========================================= */

(() => {

    "use strict";

    /* =====================================
       ACADEMY CONFIGURATION
       ===================================== */

    const STORAGE_KEY = "drGodwillProgressV1";

    const PASS_SCORE = 80;

    const REWARDS = Object.freeze({

        lesson: 50,
        quiz: 100,
        perfectQuiz: 50,
        game: 75

    });

    const MODULES = Object.freeze([

        "human-body",
        "skeleton",
        "heart",
        "lungs",
        "brain",
        "digestion",
        "muscles",
        "blood",
        "germs",
        "first-aid",
        "instruments",
        "surgery"

    ]);

    const TOTAL_MODULES = MODULES.length;

    /* =====================================
       DEFAULT STUDENT PROGRESS
       ===================================== */

    function createDefaultProgress() {

        return {

            version: 1,

            completedLessons: [],

            quizResults: {},

            completedGames: [],

            createdAt: new Date().toISOString(),

            updatedAt: null

        };

    }

    /* =====================================
       VALIDATE SAVED PROGRESS
       ===================================== */

    function validModule(moduleId) {

        return MODULES.includes(moduleId);

    }

    function cleanModuleList(list) {

        if (!Array.isArray(list)) return [];

        return [...new Set(
            list.filter(validModule)
        )];

    }

    function normalizeProgress(saved) {

        const clean = createDefaultProgress();

        if (!saved || typeof saved !== "object") {

            return clean;

        }

        clean.completedLessons =
            cleanModuleList(saved.completedLessons);

        if (
            saved.quizResults &&
            typeof saved.quizResults === "object"
        ) {

            MODULES.forEach(moduleId => {

                const result = saved.quizResults[moduleId];

                if (!result) return;

                const score = Number(result.bestScore);

                if (
                    !Number.isFinite(score) ||
                    score < 0 ||
                    score > 100
                ) return;

                clean.quizResults[moduleId] = {

                    bestScore: score,

                    attempts: Math.max(
                        1,
                        Math.floor(Number(result.attempts) || 1)
                    ),

                    passed: score >= PASS_SCORE,

                    lastAttempt: result.lastAttempt || null

                };

            });

        }

        clean.completedGames =
            cleanModuleList(saved.completedGames)
                .filter(moduleId =>
                    clean.quizResults[moduleId]?.passed === true
                );

        clean.createdAt =
            saved.createdAt || clean.createdAt;

        clean.updatedAt =
            saved.updatedAt || null;

        return clean;

    }

    /* =====================================
       LOCAL STORAGE
       ===================================== */

    function loadProgress() {

        try {

            const saved = localStorage.getItem(STORAGE_KEY);

            if (!saved) {

                return createDefaultProgress();

            }

            return normalizeProgress(
                JSON.parse(saved)
            );

        } catch (error) {

            console.warn("Unable to load academy progress.");

            return createDefaultProgress();

        }

    }

    let progress = loadProgress();

    let storageAvailable = true;

    function saveProgress() {

        progress.updatedAt = new Date().toISOString();

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(progress)
            );

            storageAvailable = true;

        } catch (error) {

            storageAvailable = false;

            console.warn("Unable to save academy progress.");

        }

        updateDashboard();

        document.dispatchEvent(

            new CustomEvent("academyProgressChanged", {

                detail: getProgress()

            })

        );

    }

    /* =====================================
       MEDICAL BADGES
       ===================================== */

    function getBadges() {

        return MODULES.filter(moduleId =>

            progress.quizResults[moduleId]?.passed === true

        );

    }

    /* =====================================
       GAME UNLOCKING
       ===================================== */

    function getUnlockedGames() {

        return getBadges();

    }

    function isGameUnlocked(moduleId) {

        if (!validModule(moduleId)) return false;

        return progress.quizResults[moduleId]?.passed === true;

    }

    /* =====================================
       EXPERIENCE POINTS
       ===================================== */

    function calculateXP() {

        let xp = 0;

        xp += progress.completedLessons.length
            * REWARDS.lesson;

        MODULES.forEach(moduleId => {

            const result = progress.quizResults[moduleId];

            if (!result) return;

            if (result.passed) {

                xp += REWARDS.quiz;

            }

            if (result.bestScore === 100) {

                xp += REWARDS.perfectQuiz;

            }

        });

        xp += progress.completedGames.length
            * REWARDS.game;

        return xp;

    }

    /* =====================================
       STUDENT LEVELS
       ===================================== */

    function getLevel() {

        const xp = calculateXP();

        if (xp >= 1500) {

            return {

                number: 3,

                name: "Future Surgeon",

                translationKey: "futureSurgeon",

                minimumXP: 1500,

                nextLevelXP: null

            };

        }

        if (xp >= 500) {

            return {

                number: 2,

                name: "Junior Doctor",

                translationKey: "juniorDoctor",

                minimumXP: 500,

                nextLevelXP: 1500

            };

        }

        return {

            number: 1,

            name: "Medical Explorer",

            translationKey: "medicalExplorer",

            minimumXP: 0,

            nextLevelXP: 500

        };

    }

    /* =====================================
       COMPLETE A MEDICAL LESSON
       ===================================== */

    function completeLesson(moduleId) {

        if (!validModule(moduleId)) {

            return {

                success: false,

                reason: "invalidModule"

            };

        }

        if (progress.completedLessons.includes(moduleId)) {

            return {

                success: true,

                alreadyCompleted: true,

                earnedXP: 0

            };

        }

        const previousXP = calculateXP();

        const previousLevel = getLevel().number;

        progress.completedLessons.push(moduleId);

        saveProgress();

        return {

            success: true,

            alreadyCompleted: false,

            earnedXP: calculateXP() - previousXP,

            levelUp: getLevel().number > previousLevel

        };

    }

    function isLessonCompleted(moduleId) {

        return progress.completedLessons.includes(moduleId);

    }

    /* =====================================
       SUBMIT MEDICAL QUIZ RESULTS
       ===================================== */

    function submitQuiz(moduleId, correctAnswers, totalQuestions) {

        if (!validModule(moduleId)) {

            return {

                success: false,

                reason: "invalidModule"

            };

        }

        if (
            !Number.isInteger(correctAnswers) ||
            !Number.isInteger(totalQuestions) ||
            totalQuestions !== 10 ||
            correctAnswers < 0 ||
            correctAnswers > totalQuestions
        ) {

            return {

                success: false,

                reason: "invalidQuizResult"

            };

        }

        if (!isLessonCompleted(moduleId)) {

            return {

                success: false,

                reason: "lessonNotCompleted"

            };

        }

        const previousXP = calculateXP();

        const previousLevel = getLevel().number;

        const score =
            (correctAnswers / totalQuestions) * 100;

        const previousResult =
            progress.quizResults[moduleId];

        const previouslyPassed =
            previousResult?.passed === true;

        const bestScore = Math.max(

            previousResult?.bestScore || 0,

            score

        );

        progress.quizResults[moduleId] = {

            bestScore: bestScore,

            attempts: (previousResult?.attempts || 0) + 1,

            passed: bestScore >= PASS_SCORE,

            lastAttempt: new Date().toISOString()

        };

        saveProgress();

        return {

            success: true,

            score: score,

            bestScore: bestScore,

            passed: score >= PASS_SCORE,

            perfectScore: score === 100,

            earnedXP: calculateXP() - previousXP,

            newBadge: !previouslyPassed && score >= PASS_SCORE,

            gameUnlocked: isGameUnlocked(moduleId),

            levelUp: getLevel().number > previousLevel

        };

    }

    /* =====================================
       COMPLETE MEDICAL GAME
       ===================================== */

    function completeGame(moduleId) {

        if (!validModule(moduleId)) {

            return {

                success: false,

                reason: "invalidModule"

            };

        }

        if (!isGameUnlocked(moduleId)) {

            return {

                success: false,

                reason: "gameLocked"

            };

        }

        if (progress.completedGames.includes(moduleId)) {

            return {

                success: true,

                alreadyCompleted: true,

                earnedXP: 0

            };

        }

        const previousXP = calculateXP();

        const previousLevel = getLevel().number;

        progress.completedGames.push(moduleId);

        saveProgress();

        return {

            success: true,

            alreadyCompleted: false,

            earnedXP: calculateXP() - previousXP,

            levelUp: getLevel().number > previousLevel

        };

    }

    /* =====================================
       ACADEMY COMPLETION
       ===================================== */

    function isAcademyCompleted() {

        return (

            progress.completedLessons.length === TOTAL_MODULES &&

            getBadges().length === TOTAL_MODULES &&

            progress.completedGames.length === TOTAL_MODULES

        );

    }

    function getCompletionPercentage() {

        const totalActivities = TOTAL_MODULES * 3;

        const completedActivities =

            progress.completedLessons.length +

            getBadges().length +

            progress.completedGames.length;

        return Math.round(

            (completedActivities / totalActivities) * 100

        );

    }

    /* =====================================
       STUDENT PROGRESS REPORT
       ===================================== */

    function getProgress() {

        return {

            xp: calculateXP(),

            level: getLevel(),

            totalModules: TOTAL_MODULES,

            completedLessons: [
                ...progress.completedLessons
            ],

            quizResults: JSON.parse(
                JSON.stringify(progress.quizResults)
            ),

            badges: getBadges(),

            unlockedGames: getUnlockedGames(),

            completedGames: [
                ...progress.completedGames
            ],

            completionPercentage: getCompletionPercentage(),

            academyCompleted: isAcademyCompleted(),

            storageAvailable: storageAvailable,

            createdAt: progress.createdAt,

            updatedAt: progress.updatedAt

        };

    }

    /* =====================================
       LANGUAGE INTEGRATION
       ===================================== */

    function translate(key, fallback) {

        if (window.AcademyLanguage) {

            return window.AcademyLanguage.translate(key);

        }

        return fallback || key;

    }

    /* =====================================
       HOMEPAGE DASHBOARD
       ===================================== */

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    }

    function updateDashboard() {

        const student = getProgress();

        setText("xpCount", student.xp);

        setText(

            "lessonCount",

            `${student.completedLessons.length}/${TOTAL_MODULES}`

        );

        setText(

            "badgeCount",

            `${student.badges.length}/${TOTAL_MODULES}`

        );

        setText(

            "gameCount",

            `${student.unlockedGames.length}/${TOTAL_MODULES}`

        );

        const level = student.level;

        const levelLabel = translate(

            "levelLabel",

            "LEVEL"

        );

        const levelElement =
            document.getElementById("studentLevel");

        if (levelElement) {

            levelElement.removeAttribute("data-i18n");

            levelElement.textContent =
                `${levelLabel} ${level.number}`;

        }

        const rankElement =
            document.getElementById("studentRank");

        if (rankElement) {

            rankElement.dataset.i18n = level.translationKey;

            rankElement.textContent = translate(

                level.translationKey,

                level.name

            );

        }

        updateLevelCards(level.number);

    }

    /* =====================================
       UPDATE LEVEL STATUS CARDS
       ===================================== */

    function updateLevelCards(currentLevel) {

        const cards = document.querySelectorAll(

            ".levels-grid .level-card"

        );

        cards.forEach((card, index) => {

            const levelNumber = index + 1;

            const unlocked = levelNumber <= currentLevel;

            card.classList.toggle(

                "current-level",

                unlocked

            );

            card.classList.toggle(

                "locked-level",

                !unlocked

            );

            const status = card.querySelector(".level-status");

            if (!status) return;

            const key = unlocked ? "available" : "locked";

            status.dataset.i18n = key;

            status.textContent = translate(

                key,

                unlocked ? "Available" : "Locked"

            );

        });

    }

    /* =====================================
       RESET STUDENT PROGRESS
       For future parent dashboard
       ===================================== */

    function resetProgress(confirmed = false) {

        if (confirmed !== true) {

            return false;

        }

        progress = createDefaultProgress();

        saveProgress();

        return true;

    }

    /* =====================================
       SYNCHRONIZE OPEN BROWSER TABS
       ===================================== */

    window.addEventListener("storage", event => {

        if (event.key !== STORAGE_KEY) return;

        progress = loadProgress();

        updateDashboard();

        document.dispatchEvent(

            new CustomEvent("academyProgressChanged", {

                detail: getProgress()

            })

        );

    });

    /* =====================================
       INITIALIZATION
       ===================================== */

    document.addEventListener(

        "academyLanguageChanged",

        updateDashboard

    );

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            updateDashboard

        );

    } else {

        updateDashboard();

    }

    /* =====================================
       PUBLIC ACADEMY PROGRESS API
       ===================================== */

    window.AcademyProgress = Object.freeze({

        modules: MODULES,

        rewards: REWARDS,

        passScore: PASS_SCORE,

        getProgress: getProgress,

        getLevel: getLevel,

        getBadges: getBadges,

        getUnlockedGames: getUnlockedGames,

        completeLesson: completeLesson,

        isLessonCompleted: isLessonCompleted,

        submitQuiz: submitQuiz,

        isGameUnlocked: isGameUnlocked,

        completeGame: completeGame,

        isAcademyCompleted: isAcademyCompleted,

        getCompletionPercentage: getCompletionPercentage,

        updateDashboard: updateDashboard,

        resetProgress: resetProgress

    });

})();

/* =========================================
   END — GODZYA GROUP
   Learn. Care. Heal.
   ========================================= */
