document.addEventListener("DOMContentLoaded", () => {

    // ================= ELEMENTLER =================
    const garageBtn = document.querySelector(".garageBtn");
    const garageScreen = document.getElementById("garageScreen");
    const garageBackBtn = document.getElementById("garageBackBtn");

    const menu = document.getElementById("menu");

    const carImgEl = document.getElementById("garageCarImg");
    const carNameEl = document.getElementById("carName");
    const carBonusEl = document.getElementById("carBonus");
    const carPriceEl = document.getElementById("carPrice");
    const actionBtn = document.getElementById("garageActionBtn");

    const leftBtn = document.getElementById("carLeft");
    const rightBtn = document.getElementById("carRight");

    const coinText = document.getElementById("garageCoinText");

    // ⚠️ game.js içindeki coinScore'a erişiyoruz
    function getCoins() {
        return window.coinScore ?? 0;
    }

    function setCoins(value) {
        window.coinScore = value;

        if (coinText) {
            coinText.innerText = value;
        }
    }

    // ================= CARS =================
    const cars = [
        { name: "Starter", img: "car/car1.png", price: 0, bonus: 10, unlocked: true },
        { name: "Street", img: "car/car2.png", price: 500, bonus: 15, unlocked: false },
        { name: "Sport", img: "car/car3.png", price: 1200, bonus: 20, unlocked: false },
        { name: "GT", img: "car/car4.png", price: 2500, bonus: 25, unlocked: false },
        { name: "Hyper", img: "car/car5.png", price: 5000, bonus: 30, unlocked: false },
    ];

    let current = 0;
    let selectedCar = 0;

    // ================= GARAGE AÇ =================
    garageBtn?.addEventListener("click", () => {

        if (!menu || !garageScreen) return;

        menu.style.display = "none";
        garageScreen.style.display = "flex";

        setCoins(getCoins());

        loadCar();
    });

    // ================= GERİ =================
    garageBackBtn?.addEventListener("click", () => {
        garageScreen.style.display = "none";
        menu.style.display = "flex";
    });

    // ================= LOAD CAR =================
    function loadCar() {

        const car = cars[current];

        carImgEl.src = car.img;
        carNameEl.innerText = car.name;
        carBonusEl.innerText = "+" + car.bonus + " SCORE";

        if (car.unlocked) {

            carPriceEl.innerText = "OWNED";

            actionBtn.innerText =
                (selectedCar === current) ? "SELECTED" : "SELECT";

        } else {
            carPriceEl.innerText = "🪙 " + car.price;
            actionBtn.innerText = "BUY";
        }
    }

    // ================= ARROW =================
    leftBtn?.addEventListener("click", () => {
        current--;
        if (current < 0) current = cars.length - 1;
        loadCar();
    });

    rightBtn?.addEventListener("click", () => {
        current++;
        if (current >= cars.length) current = 0;
        loadCar();
    });

    // ================= BUY / SELECT =================
garageBtn.addEventListener("click", () => {
    menu.style.display = "none";
    document.getElementById("hud").style.display = "none";

    garageScreen.style.display = "flex";

    setTimeout(() => {
        loadCar();
    }, 50);
});
});