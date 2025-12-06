const clickCounterBox = document.querySelector("#clickCounterBox");
const soundboardContainer = document.querySelector(".soundboard");
const shopContent = document.querySelector("#shopContent");
const shopModal = document.querySelector("#shopModal");
const shopButton = document.getElementById('shopBox');
const volumeSlider = document.getElementById("volumeSlider");
const volumeValueDisplay = document.getElementById("volumeValue");
let masterVolume = parseFloat(localStorage.getItem("masterVolume")) || 0.5;

const cha_ching=new Audio("ka-ching.mp3")

// All sounds
const SOUND_PRICES = {
    'pew_pew': 0,
    'pikachu': 20,
    'FBI_open': 25,
    'USA': 50,
    'laugh': 75,
    'ding': 30,
    'boom': 50,
    'explosion': 100 
};

const SOUND_FILES = {
    pew_pew: "pew-pew.mp3",
    pikachu:  "pikachu.mp3",
    FBI_open: "fbi-open-up.mp3",
    USA:  "eagle-sound.mp3",
    laugh:"sitcom-laughing-1.mp3",
    ding: "ding-sound-effect_2.mp3",
    boom: "vine-boom.mp3",
    explosion:"explosion.mp3"
};

volumeSlider.value = masterVolume;
volumeValueDisplay.textContent = Math.round(masterVolume * 100) + "%";
volumeSlider.addEventListener("input", (e) => {
    masterVolume = parseFloat(e.target.value);
    volumeValueDisplay.textContent = Math.round(masterVolume * 100) + "%";
    localStorage.setItem("masterVolume", masterVolume); 
});


let clickCount = JSON.parse(localStorage.getItem("clickCount")) || 0;
let coins = JSON.parse(localStorage.getItem("coins")) || 0;

//owned sound effects
let ownedSounds = JSON.parse(localStorage.getItem("ownedSounds")) || {pikachu:true, pew_pew:true};


function reload_webpage(clickCount,coins,ownedSounds){
    display_coins(clickCount,coins)
    renderSoundboard();

}

reload_webpage(clickCount,coins,ownedSounds);// calling to auto call when website refresh
function display_coins(clickCount,coin){
     clickCounterBox.innerHTML = `
         <img src="ShinyGoldCoin.png" alt="Coin" class="coin-icon">
         ${coins} <span class="label">coins</span><br>
         ${clickCount} <span class="label">clicks</span>
     `;
}

function set_coins(clickCount,coins){
    localStorage.setItem("clickCount", clickCount);
    localStorage.setItem("coins",coins);
}

document.addEventListener("click", function(event){
    handleCoinClick(event)
    // coin_sound.pause();
    set_coins(clickCount,coins);
    display_coins(clickCount,coins);
    console.log(event.target.tagName)
})


function handleCoinClick(event) {
    // Only increment coins/clicks if the click is NOT on a button (to prevent double counting)
    if (event.target.tagName !== 'BUTTON' && event.target.tagName !== 'IMG' && event.target!=shopButton && event.target != shopModal) {
        const sound = new Audio("super-mario-coin-sound.mp3");
        sound.volume = 0.1;
        sound.play();
        clickCount++;
        coins++;
        console.log(`Clicks: ${clickCount}, Coins: ${coins}`);
    }
}

shopButton.addEventListener("click", function(event){
    shopModal.style.display="flex";
    renderShop()

})

const minecraft_click=new Audio("minecraft_click.mp3");
function renderShop() {
    minecraft_click.pause();
    minecraft_click.play();
    shopContent.innerHTML = '<h2>Shop</h2>';
    // 2. Shop Modal Close (by clicking the backdrop)
            shopModal.addEventListener('click', (event) => {
                console.log(event.target)
                if (event.target === shopModal) {
                    shopModal.style.display = 'none';
                    minecraft_click.volume = masterVolume;
                        minecraft_click.pause();
                        minecraft_click.play();
                }
            });

    // 3. Shop Modal Close (by pressing Escape key)
            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    shopModal.style.display = 'none';
                    minecraft_click.volume = masterVolume;
                        minecraft_click.pause();
                        minecraft_click.play();
                }
            });

    // Create a shop item for every sound
    for (const sound in SOUND_PRICES) {
        const price = SOUND_PRICES[sound];
        const isOwned = ownedSounds[sound];
        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'shop-item';
        itemDiv.innerHTML = `
            <span class="shop-name">${sound.toUpperCase()}</span>
            <span class="shop-status">
                ${isOwned ? 'Purchased' : `${price} <img src="ShinyGoldCoin.png" alt="Coin" class="coin-icon-small">`}
            </span>`;
        
        if (!isOwned) {
            const buyButton = document.createElement('button');
            buyButton.className = 'buy-btn';
            buyButton.textContent = 'Buy';
            buyButton.disabled = coins < price;
            
            buyButton.addEventListener('click', (e) => {
                    e.stopPropagation(); 
                    purchaseSound(sound, price);
            });
            
            itemDiv.querySelector('.shop-status').appendChild(buyButton);
        }
        
        shopContent.appendChild(itemDiv);
    }
}

function purchaseSound(soundName, price) {
    if (coins >= price && !ownedSounds[soundName]) {
        coins -= price;
        cha_ching.pause();
        cha_ching.play();
        ownedSounds[soundName] = true;
        localStorage.setItem("clickCount", clickCount);
        localStorage.setItem("coins", coins);
        localStorage.setItem("ownedSounds", JSON.stringify(ownedSounds));
        renderSoundboard();
        renderShop();
        console.log(`Purchased ${soundName} for ${price} coins.`);

    } else if (ownedSounds[soundName]) {
        console.log(`${soundName} already owned.`);
    } else {
        alert("Not enough coins!");
    }
}

function renderSoundboard() {
    soundboardContainer.innerHTML = ''; // Clear existing buttons

    // Create a button for every sound the user OWNS
    for (const sound in ownedSounds) {
        if (ownedSounds[sound] === true) {
            const button = document.createElement('button');
            button.className = 'sound-btn';
            button.textContent = sound.toUpperCase(); // Display sound name
            button.addEventListener('click', (e) => {
                e.stopPropagation(); // Stop click from bubbling to document (prevent double coin add)
                playSound(sound);
            });
            soundboardContainer.appendChild(button);
        }
    }
}

const SOUND_PLAYERS = {};

for (let name in SOUND_FILES) {
    SOUND_PLAYERS[name] = new Audio(SOUND_FILES[name]);
}

function playSound(soundName) {

    if (!ownedSounds[soundName]) {
        console.warn(`Sound ${soundName} is not owned!`);
        return;
    }

    const audio = SOUND_PLAYERS[soundName];

    if (!audio) {
        console.error(`No audio file found for: ${soundName}`);
        return;
    }

    // STOP overlap: restart same audio instead of stacking
    audio.pause();
    audio.currentTime = 0;
    audio.volume = masterVolume;
    audio.play().catch(err => console.log(err));
}


































































// // contains owned sounds
// let ownedSounds = JSON.parse(localStorage.getItem("ownedSounds")) || { 'dog': true };


// function updateDisplay() {
//     // Save to local storage
//     localStorage.setItem("clickCount", clickCount);
//     localStorage.setItem("coins", coins);
//     localStorage.setItem("ownedSounds", JSON.stringify(ownedSounds));

//     // Update the counter display
//     clickCounterBox.innerHTML = `
//         <img src="ShinyGoldCoin.png" alt="Coin" class="coin-icon">
//         ${coins} <span class="label">coins</span><br>
//         ${clickCount} <span class="label">clicks</span>
//     `;
//     renderSoundboard(); // Re-render to ensure owned buttons are available
//     renderShop(); // Re-render shop to update 'Purchased' status
// }

// function handleCoinClick(event) {
//     // Only increment coins/clicks if the click is NOT on a button (to prevent double counting)
//     if (event.target.tagName !== 'BUTTON' && event.target.tagName !== 'IMG') {
//         clickCount++;
//         coins++;
//         updateDisplay();
//         console.log(`Clicks: ${clickCount}, Coins: ${coins}`);
//     }
// }

// function playSound(soundName) {
//     if (ownedSounds[soundName]) {
//         // Placeholder: In a real game, you would load sound files (e.g., dog.mp3)
//         console.log(`Playing sound: ${soundName}`);
        
//         // This plays the relaxing-guitar-loop for all clicks, as per your original logic for the SMASH button
//         const audio = new Audio('relaxing-guitar-loop-v5-245859.mp3');
//         audio.play();

//         // Optional: A real implementation would look like this if you had the sound files:
//         // const audio = new Audio(`./sounds/${soundName}.mp3`);
//         // audio.play();

//     } else {
//         console.warn(`Sound ${soundName} is not owned!`);
//     }
// }


// // --- Soundboard & Shop Rendering ---

// function renderSoundboard() {
//     soundboardContainer.innerHTML = ''; // Clear existing buttons

//     // Create a button for every sound the user OWNS
//     for (const sound in ownedSounds) {
//         if (ownedSounds[sound] === true) {
//             const button = document.createElement('button');
//             button.className = 'sound-btn';
//             button.textContent = sound.toUpperCase(); // Display sound name
//             button.addEventListener('click', () => playSound(sound));
            
//             // Special styling for the SMASH button if it's owned
//             if (sound === 'SMASH') {
//                 button.style.gridColumn = '2 / span 1';
//             }
//             soundboardContainer.appendChild(button);
//         }
//     }
// }

// function renderShop() {
//     shopContent.innerHTML = '<h2>Shop</h2>';

//     // Create a shop item for every sound
//     for (const sound in SOUND_PRICES) {
//         const price = SOUND_PRICES[sound];
//         const isOwned = ownedSounds[sound];
        
//         const itemDiv = document.createElement('div');
//         itemDiv.className = 'shop-item';
//         itemDiv.innerHTML = `
//             <span class="shop-name">${sound.toUpperCase()}</span>
//             <span class="shop-status">
//                 ${isOwned ? 'Purchased' : `${price} <img src="ShinyGoldCoin.png" alt="Coin" class="coin-icon-small">`}
//             </span>
//         `;
        
//         if (!isOwned) {
//             const buyButton = document.createElement('button');
//             buyButton.className = 'buy-btn';
//             buyButton.textContent = 'Buy';
//             buyButton.disabled = coins < price;
            
//             buyButton.addEventListener('click', () => purchaseSound(sound, price));
            
//             itemDiv.querySelector('.shop-status').appendChild(buyButton);
//         }
        
//         shopContent.appendChild(itemDiv);
//     }
// }

// function purchaseSound(soundName, price) {
//     if (coins >= price && !ownedSounds[soundName]) {
//         coins -= price;
//         ownedSounds[soundName] = true;
//         updateDisplay();
//         console.log(`Purchased ${soundName} for ${price} coins.`);
//     } else if (ownedSounds[soundName]) {
//         console.log(`${soundName} already owned.`);
//     } else {
//         alert("Not enough coins!");
//     }
// }


// // Initialize the display and soundboard on load
// document.addEventListener('DOMContentLoaded', () => {
//     updateDisplay();

//     // 1. Shop Modal Open
//     shopButton.addEventListener('click', () => {
//         renderShop(); // Ensure shop is up-to-date before opening
//         shopModal.style.display = 'flex'; 
//     });

//     // 2. Shop Modal Close (by clicking the backdrop)
//     shopModal.addEventListener('click', (event) => {
//         if (event.target === shopModal) {
//             shopModal.style.display = 'none';
//         }
//     });

//     // 3. Shop Modal Close (by pressing Escape key)
//     document.addEventListener('keydown', (event) => {
//         if (event.key === 'Escape') {
//             shopModal.style.display = 'none';
//         }
//     });

//     // 4. Global click listener to grant coins/clicks
//     document.addEventListener("click", handleCoinClick);
    
// });