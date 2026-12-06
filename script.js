console.log("Script File Parse Start (v2026-12-06-1635)...");

// On-screen logger
function screenLog(msg) {
    const log = document.getElementById('on-screen-log');
    if (log) {
        const div = document.createElement('div');
        div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
        log.appendChild(div);
        log.scrollTop = log.scrollHeight;
    }
    console.log(msg);
}

screenLog("script.js parsing - v1635");

window.showModal = function(visible) {
    screenLog("showModal: " + visible);
    const modal = document.getElementById('profile-modal');
    if (!modal) {
        screenLog("ERROR: #profile-modal missing");
        return;
    }
    if (visible) {
        if (typeof modal.showModal === 'function') {
            modal.showModal();
        } else {
            modal.style.display = 'flex';
        }
        const nameInput = document.getElementById('modal-profile-name');
        if (nameInput) setTimeout(() => nameInput.focus(), 50);
    } else {
        if (typeof modal.close === 'function') {
            modal.close();
        } else {
            modal.style.display = 'none';
        }
    }
};

window.saveProfile = function() {
    screenLog("saveProfile started");
    const modalProfileName = document.getElementById('modal-profile-name');
    const modalParticipantArea = document.getElementById('modal-participant-area');
    
    if (!modalProfileName || !modalParticipantArea) {
        screenLog("ERROR: Modal elements missing");
        return;
    }
    
    const name = modalProfileName.value.trim();
    const text = modalParticipantArea.value.trim();
    const names = text.split('\n')
        .map(n => n.trim())
        .filter(n => n.length > 0)
        .slice(0, 20);

    if (!name) {
        alert('Please enter a profile name.');
        return;
    }
    if (names.length === 0) {
        alert('Please enter at least one participant.');
        return;
    }

    if (typeof window.profiles === 'undefined') window.profiles = {};
    window.profiles[name] = names;
    
    if (window.saveProfiles) window.saveProfiles();
    if (window.updateProfileSelects) window.updateProfileSelects();
    
    window.participants = [...names];
    const profileSelect = document.getElementById('profile-select');
    if (profileSelect) profileSelect.value = name;
    if (window.updateParticipantList) window.updateParticipantList();
    
    screenLog("Profile saved: " + name);
    window.showModal(false);
};

window.modifyProfile = function() {
    console.log("window.modifyProfile executing");
    const profileSelect = document.getElementById('profile-select');
    const modalProfileSelect = document.getElementById('modal-profile-select');
    const modalProfileName = document.getElementById('modal-profile-name');
    const modalParticipantArea = document.getElementById('modal-participant-area');
    const modalDeleteBtn = document.getElementById('modal-delete-profile');
    
    if (!profileSelect) return;
    const selected = profileSelect.value;
    if (!selected) {
        alert('Please select a profile to modify.');
        return;
    }
    
    if (modalProfileSelect) modalProfileSelect.value = selected;
    if (modalProfileName) modalProfileName.value = selected;
    if (modalParticipantArea && profiles[selected]) {
        modalParticipantArea.value = profiles[selected].join('\n');
    }
    if (modalDeleteBtn) modalDeleteBtn.style.display = 'inline-block';
    
    console.log("Showing modal via modifyProfile");
    window.showModal(true);
};

window.deleteProfile = function() {
    const profileSelect = document.getElementById('profile-select');
    if (!profileSelect) return;
    const selected = profileSelect.value;
    if (!selected) {
        alert('Please select a profile to delete.');
        return;
    }
    if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
        delete profiles[selected];
        if (window.saveProfiles) window.saveProfiles();
        if (window.updateProfileSelects) window.updateProfileSelects();
        profileSelect.value = '';
        window.participants = [];
        if (window.updateParticipantList) window.updateParticipantList();
    }
};

window.deleteModalProfile = function() {
    const modalProfileSelect = document.getElementById('modal-profile-select');
    const selected = modalProfileSelect ? modalProfileSelect.value : null;
    if (selected && profiles[selected]) {
        if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
            delete profiles[selected];
            if (window.saveProfiles) window.saveProfiles();
            if (window.updateProfileSelects) window.updateProfileSelects();
            window.showModal(false);
        }
    }
};

/**
 * GLOBAL ERROR HANDLING - Very first thing after basic window functions
 */
window.onerror = function(message, source, lineno, colno, error) {
    const errorMsg = `GLOBAL ERROR: ${message} at ${source}:${lineno}:${colno}`;
    console.error(errorMsg);
    alert(errorMsg); // Add alert for visibility
    let overlay = document.getElementById('debug-error-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'debug-error-overlay';
        overlay.style = "position:fixed;top:0;left:0;width:100%;background:red;color:white;z-index:99999;padding:10px;font-family:monospace;font-size:12px;";
        document.body.prepend(overlay);
    }
    overlay.textContent = errorMsg;
    return false;
};

// Data state - using window to ensure they are truly global
window.participants = [];
window.profiles = {};

    window.saveProfiles = function() {
    console.log("Saving profiles to localStorage", window.profiles);
    localStorage.setItem('duckRaceProfiles', JSON.stringify(window.profiles));
};

window.saveParticipants = function() {
    console.log("Saving participants to localStorage", window.participants);
    localStorage.setItem('duckRaceParticipants', JSON.stringify(window.participants));
};

/**
 * INITIALIZATION BLOCK
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOMContentLoaded: Initializing app...");

    // Diagnostic indicator
    const versionDisplay = document.getElementById('debug-version');
    if (versionDisplay) {
        versionDisplay.textContent = "Deployment ID: 2026-12-06-1635 | JS Loaded: Yes";
        versionDisplay.style.color = "green";
    }

    // UI Element References
    const participantList = document.getElementById('participant-list');
    const themeSelect = document.getElementById('theme-select');
    const durationInput = document.getElementById('duration');
    const startRaceBtn = document.getElementById('start-race');
    const stopRaceBtn = document.getElementById('stop-race');
    const resetRaceBtn = document.getElementById('reset-race');
    const profileSelect = document.getElementById('profile-select');
    const modalProfileSelect = document.getElementById('modal-profile-select');
    const setupSection = document.getElementById('setup-section');
    const raceSection = document.getElementById('race-section');
    const leaderboardSection = document.getElementById('leaderboard-section');
    const timerDisplay = document.getElementById('timer-display');
    const participantsContainer = document.getElementById('participants-container');
    const leaderboardList = document.getElementById('leaderboard-list');

    // Load Data
    try {
        window.participants = JSON.parse(localStorage.getItem('duckRaceParticipants')) || [];
        window.profiles = JSON.parse(localStorage.getItem('duckRaceProfiles')) || {};
    } catch (e) {
        console.error("Storage Load Error:", e);
    }

    // Theme Data
    const themes = {
        celebrity_ducks: [
            'celebrity_ducks/001-donald-trump.png', 'celebrity_ducks/002-george-clooney.png', 'celebrity_ducks/003-king-charles-iii.png', 'celebrity_ducks/004-barack-obama.png', 'celebrity_ducks/005-dolly-parton.png', 'celebrity_ducks/006-oprah-winfrey.png', 'celebrity_ducks/007-elton-john.png', 'celebrity_ducks/008-taylor-swift.png', 'celebrity_ducks/009-beyonce.png', 'celebrity_ducks/010-snoop-dogg.png', 'celebrity_ducks/011-dwayne-johnson.png', 'celebrity_ducks/012-gordon-ramsay.png', 'celebrity_ducks/013-david-beckham.png', 'celebrity_ducks/014-serena-williams.png', 'celebrity_ducks/015-keanu-reeves.png', 'celebrity_ducks/016-adele.png', 'celebrity_ducks/017-rihanna.png', 'celebrity_ducks/018-lady-gaga.png', 'celebrity_ducks/019-ed-sheeran.png', 'celebrity_ducks/020-billie-eilish.png', 'celebrity_ducks/021-freddie-mercury.png', 'celebrity_ducks/022-elvis-presley.png', 'celebrity_ducks/023-prince.png', 'celebrity_ducks/024-david-bowie.png', 'celebrity_ducks/025-michael-jackson.png', 'celebrity_ducks/026-charlie-chaplin.png', 'celebrity_ducks/027-marilyn-monroe.png', 'celebrity_ducks/028-audrey-hepburn.png', 'celebrity_ducks/029-lucille-ball.png', 'celebrity_ducks/030-buster-keaton.png', 'celebrity_ducks/031-bruce-lee.png', 'celebrity_ducks/032-james-dean.png', 'celebrity_ducks/033-marlon-brando.png', 'celebrity_ducks/034-elizabeth-taylor.png', 'celebrity_ducks/035-judy-garland.png', 'celebrity_ducks/036-cary-grant.png', 'celebrity_ducks/037-katharine-hepburn.png', 'celebrity_ducks/038-gene-kelly.png', 'celebrity_ducks/039-fred-astaire.png', 'celebrity_ducks/040-ginger-rogers.png', 'celebrity_ducks/041-robin-williams.png', 'celebrity_ducks/042-betty-white.png', 'celebrity_ducks/043-sean-connery.png', 'celebrity_ducks/044-carrie-fisher.png', 'celebrity_ducks/045-christopher-lee.png', 'celebrity_ducks/046-alan-rickman.png', 'celebrity_ducks/047-maggie-smith.png', 'celebrity_ducks/048-james-earl-jones.png', 'celebrity_ducks/049-angela-lansbury.png', 'celebrity_ducks/050-ian-mckellen.png', 'celebrity_ducks/051-lionel-messi.png', 'celebrity_ducks/052-cristiano-ronaldo.png', 'celebrity_ducks/053-usain-bolt.png', 'celebrity_ducks/054-simone-biles.png', 'celebrity_ducks/055-lewis-hamilton.png', 'celebrity_ducks/056-shaquille-o-neal.png', 'celebrity_ducks/057-michael-jordan.png', 'celebrity_ducks/058-lebron-james.png', 'celebrity_ducks/059-tiger-woods.png', 'celebrity_ducks/060-roger-federer.png', 'celebrity_ducks/061-rafael-nadal.png', 'celebrity_ducks/062-andy-murray.png', 'celebrity_ducks/063-mo-farah.png', 'celebrity_ducks/064-jessica-ennis-hill.png', 'celebrity_ducks/065-naomi-osaka.png', 'celebrity_ducks/066-stephen-curry.png', 'celebrity_ducks/067-mike-tyson.png', 'celebrity_ducks/068-muhammad-ali.png', 'celebrity_ducks/069-ronda-rousey.png', 'celebrity_ducks/070-lando-norris.png', 'celebrity_ducks/071-greta-thunberg.png', 'celebrity_ducks/072-stephen-hawking.png', 'celebrity_ducks/073-albert-einstein.png', 'celebrity_ducks/074-david-attenborough.png', 'celebrity_ducks/075-steve-irwin.png', 'celebrity_ducks/076-shakira.png', 'celebrity_ducks/077-jennifer-lopez.png', 'celebrity_ducks/078-bruno-mars.png', 'celebrity_ducks/079-harry-styles.png', 'celebrity_ducks/080-dua-lipa.png', 'celebrity_ducks/081-paul-mccartney.png', 'celebrity_ducks/082-ringo-starr.png', 'celebrity_ducks/083-mick-jagger.png', 'celebrity_ducks/084-stevie-wonder.png', 'celebrity_ducks/085-tina-turner.png', 'celebrity_ducks/086-whitney-houston.png', 'celebrity_ducks/087-mariah-carey.png', 'celebrity_ducks/088-cher.png', 'celebrity_ducks/089-celine-dion.png', 'celebrity_ducks/090-madonna.png', 'celebrity_ducks/091-prince-william.png', 'celebrity_ducks/092-catherine-princess-of-wales.png', 'celebrity_ducks/093-queen-elizabeth-ii.png', 'celebrity_ducks/094-rowan-atkinson.png', 'celebrity_ducks/095-ricky-gervais.png', 'celebrity_ducks/096-stephen-fry.png', 'celebrity_ducks/097-judi-dench.png', 'celebrity_ducks/098-daniel-craig.png', 'celebrity_ducks/099-idris-elba.png', 'celebrity_ducks/100-benedict-cumberbatch.png'
        ],
        celebrity_santas: [
            'celebrity_santas/001-donald-trump.png', 'celebrity_santas/002-george-clooney.png', 'celebrity_santas/003-king-charles-iii.png', 'celebrity_santas/004-barack-obama.png', 'celebrity_santas/005-dolly-parton.png', 'celebrity_santas/006-oprah-winfrey.png', 'celebrity_santas/007-elton-john.png', 'celebrity_santas/008-taylor-swift.png', 'celebrity_santas/009-beyonce.png', 'celebrity_santas/010-snoop-dogg.png', 'celebrity_santas/011-dwayne-johnson.png', 'celebrity_santas/012-gordon-ramsay.png', 'celebrity_santas/013-david-beckham.png', 'celebrity_santas/014-serena-williams.png', 'celebrity_santas/015-keanu-reeves.png', 'celebrity_santas/016-adele.png', 'celebrity_santas/017-rihanna.png', 'celebrity_santas/018-lady-gaga.png', 'celebrity_santas/019-ed-sheeran.png', 'celebrity_santas/020-billie-eilish.png', 'celebrity_santas/021-freddie-mercury.png', 'celebrity_santas/022-elvis-presley.png', 'celebrity_santas/023-prince.png', 'celebrity_santas/024-david-bowie.png', 'celebrity_santas/025-michael-jackson.png', 'celebrity_santas/026-charlie-chaplin.png', 'celebrity_santas/027-marilyn-monroe.png', 'celebrity_santas/028-audrey-hepburn.png', 'celebrity_santas/029-lucille-ball.png', 'celebrity_santas/030-buster-keaton.png', 'celebrity_santas/031-bruce-lee.png', 'celebrity_santas/032-james-dean.png', 'celebrity_santas/033-marlon-brando.png', 'celebrity_santas/034-elizabeth-taylor.png', 'celebrity_santas/035-judy-garland.png', 'celebrity_santas/036-cary-grant.png', 'celebrity_santas/037-katharine-hepburn.png', 'celebrity_santas/038-gene-kelly.png', 'celebrity_santas/039-fred-astaire.png', 'celebrity_santas/040-ginger-rogers.png', 'celebrity_santas/041-robin-williams.png', 'celebrity_santas/042-betty-white.png', 'celebrity_santas/043-sean-connery.png', 'celebrity_santas/044-carrie-fisher.png', 'celebrity_santas/045-christopher-lee.png', 'celebrity_santas/046-alan-rickman.png', 'celebrity_santas/047-maggie-smith.png', 'celebrity_santas/048-james-earl-jones.png', 'celebrity_santas/049-angela-lansbury.png', 'celebrity_santas/050-ian-mckellen.png', 'celebrity_santas/051-lionel-messi.png', 'celebrity_santas/052-cristiano-ronaldo.png', 'celebrity_santas/053-usain-bolt.png', 'celebrity_santas/054-simone-biles.png', 'celebrity_santas/055-lewis-hamilton.png', 'celebrity_santas/056-shaquille-o-neal.png', 'celebrity_santas/057-michael-jordan.png', 'celebrity_santas/058-lebron-james.png', 'celebrity_santas/059-tiger-woods.png', 'celebrity_santas/060-roger-federer.png', 'celebrity_santas/061-rafael-nadal.png', 'celebrity_santas/062-andy-murray.png', 'celebrity_santas/063-mo-farah.png', 'celebrity_santas/064-jessica-ennis-hill.png', 'celebrity_santas/065-naomi-osaka.png', 'celebrity_santas/066-stephen-curry.png', 'celebrity_santas/067-mike-tyson.png', 'celebrity_santas/068-muhammad-ali.png', 'celebrity_santas/069-ronda-rousey.png', 'celebrity_santas/070-lando-norris.png', 'celebrity_santas/071-greta-thunberg.png', 'celebrity_santas/072-stephen-hawking.png', 'celebrity_santas/073-albert-einstein.png', 'celebrity_santas/074-david-attenborough.png', 'celebrity_santas/075-steve-irwin.png', 'celebrity_santas/076-shakira.png', 'celebrity_santas/077-jennifer-lopez.png', 'celebrity_santas/078-bruno-mars.png', 'celebrity_santas/079-harry-styles.png', 'celebrity_santas/080-dua-lipa.png', 'celebrity_santas/081-paul-mccartney.png', 'celebrity_santas/082-ringo-starr.png', 'celebrity_santas/083-mick-jagger.png', 'celebrity_santas/084-stevie-wonder.png', 'celebrity_santas/085-tina-turner.png', 'celebrity_santas/086-whitney-houston.png', 'celebrity_santas/087-mariah-carey.png', 'celebrity_santas/088-cher.png', 'celebrity_santas/089-celine-dion.png', 'celebrity_santas/090-madonna.png', 'celebrity_santas/091-prince-william.png', 'celebrity_santas/092-catherine-princess-of-wales.png', 'celebrity_santas/093-queen-elizabeth-ii.png', 'celebrity_santas/094-rowan-atkinson.png', 'celebrity_santas/095-ricky-gervais.png', 'celebrity_santas/096-stephen-fry.png', 'celebrity_santas/097-judi-dench.png', 'celebrity_santas/098-daniel-craig.png', 'celebrity_santas/099-idris-elba.png', 'celebrity_santas/100-benedict-cumberbatch.png'
        ]
    };

    // UI Update Functions
    function updateParticipantList() {
        if (!participantList) return;
        participantList.innerHTML = '';
        window.participants.forEach((name, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="participant-name-text">${name}</span>
                <div class="btn-group">
                    <button class="edit-btn" title="Edit">✎</button>
                    <button class="remove-btn" title="Remove">✖</button>
                </div>
            `;
            
            li.querySelector('.edit-btn').onclick = () => {
                const newName = prompt('Edit participant name:', name);
                if (newName && newName.trim()) {
                    window.participants[index] = newName.trim();
                    saveParticipants();
                    updateParticipantList();
                }
            };
            
            li.querySelector('.remove-btn').onclick = () => {
                window.participants.splice(index, 1);
                saveParticipants();
                updateParticipantList();
            };
            
            participantList.appendChild(li);
        });
        saveParticipants();
    }
    window.updateParticipantList = updateParticipantList;

    function updateProfileSelects() {
        if (!profileSelect || !modalProfileSelect) return;
        const profileNames = Object.keys(window.profiles);
        const options = '<option value="">-- Select Profile --</option>' + 
            profileNames.map(n => `<option value="${n}">${n}</option>`).join('');
        profileSelect.innerHTML = options;
        modalProfileSelect.innerHTML = '<option value="">-- Create New Profile --</option>' + 
            profileNames.map(n => `<option value="${n}">${n}</option>`).join('');
    }
    window.updateProfileSelects = updateProfileSelects;

    // Event Listeners
    if (profileSelect) {
        profileSelect.addEventListener('change', () => {
            const selected = profileSelect.value;
            if (selected && window.profiles[selected]) {
                window.participants = [...window.profiles[selected]];
                updateParticipantList();
            }
        });
    }

    if (modalProfileSelect) {
        modalProfileSelect.addEventListener('change', () => {
            const selected = modalProfileSelect.value;
            const nameInput = document.getElementById('modal-profile-name');
            const areaInput = document.getElementById('modal-participant-area');
            const deleteBtn = document.getElementById('modal-delete-profile');
            if (selected && window.profiles[selected]) {
                if (nameInput) nameInput.value = selected;
                if (areaInput) areaInput.value = window.profiles[selected].join('\n');
                if (deleteBtn) deleteBtn.style.display = 'inline-block';
            } else {
                if (nameInput) nameInput.value = '';
                if (areaInput) areaInput.value = '';
                if (deleteBtn) deleteBtn.style.display = 'none';
            }
        });
    }

    // Profile Management Button Listeners
    const createBtn = document.getElementById('create-profile-btn');
    if (createBtn) createBtn.onclick = () => window.showModal(true);

    const modifyBtn = document.getElementById('modify-profile-btn');
    if (modifyBtn) modifyBtn.onclick = () => window.modifyProfile();

    const deleteBtn = document.getElementById('delete-profile-btn');
    if (deleteBtn) deleteBtn.onclick = () => window.deleteProfile();

    const modalSaveBtn = document.getElementById('modal-save-profile');
    if (modalSaveBtn) modalSaveBtn.onclick = () => window.saveProfile();

    const modalDeleteBtn = document.getElementById('modal-delete-profile');
    if (modalDeleteBtn) modalDeleteBtn.onclick = () => window.deleteModalProfile();

    const modalCloseBtn = document.getElementById('modal-close');
    if (modalCloseBtn) modalCloseBtn.onclick = () => window.showModal(false);

    // Race Logic
    let raceInterval = null;
    let timerInterval = null;
    let remainingTime = 0;
    let finishedParticipants = [];

    function shuffle(array) {
        let currentIndex = array.length;
        while (currentIndex != 0) {
            let randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }

    function startRace() {
        if (window.participants.length === 0) {
            alert('Add some participants first!');
            return;
        }

        setupSection.classList.add('hidden');
        raceSection.classList.remove('hidden');
        leaderboardSection.classList.add('hidden');

        const selectedTheme = themeSelect.value;
        document.getElementById('race-track').className = `theme-${selectedTheme}`;

        const duration = parseInt(durationInput.value) || 10;
        remainingTime = duration;
        updateTimerDisplay();

        finishedParticipants = [];
        participantsContainer.innerHTML = '';

        const availableAvatars = shuffle([...themes[selectedTheme]]);

        window.participants.forEach((name, index) => {
            const lane = document.createElement('div');
            lane.className = 'participant-lane';
            
            const avatar = document.createElement('div');
            avatar.className = 'avatar';
            const avatarContent = availableAvatars[index % availableAvatars.length];
            avatar.dataset.avatarContent = avatarContent; 

            if (avatarContent.endsWith('.png')) {
                avatar.style.backgroundImage = `url('${avatarContent}')`;
                avatar.style.borderRadius = '50%';
                avatar.style.backgroundSize = 'cover';
            } else {
                avatar.textContent = avatarContent;
            }
            
            avatar.style.left = 'calc(0% - 24px)';
            
            const label = document.createElement('div');
            label.className = 'avatar-label';
            label.textContent = name;
            
            avatar.appendChild(label);
            lane.appendChild(avatar);
            participantsContainer.appendChild(lane);

            avatar.dataset.progress = 0;
            avatar.dataset.name = name;
            avatar.dataset.finished = 'false';
        });

        timerInterval = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();
            if (remainingTime <= 0) stopRace();
        }, 1000);

        raceInterval = setInterval(() => {
            const avatars = document.querySelectorAll('.avatar');
            let allFinished = true;

            avatars.forEach(avatar => {
                if (avatar.dataset.finished === 'true') return;
                allFinished = false;
                let progress = parseFloat(avatar.dataset.progress);
                const baseStep = 10 / duration;
                progress += (Math.random() * baseStep) + (Math.random() * baseStep);
                
                if (progress >= 100) {
                    progress = 100;
                    avatar.dataset.finished = 'true';
                    finishedParticipants.push({
                        name: avatar.dataset.name,
                        avatarContent: avatar.dataset.avatarContent
                    });
                }
                avatar.dataset.progress = progress;
                avatar.style.left = `calc(${progress}% - 24px)`;
            });

            if (allFinished) stopRace();
        }, 100);
    }

    function updateTimerDisplay() {
        const mins = Math.floor(remainingTime / 60).toString().padStart(2, '0');
        const secs = (remainingTime % 60).toString().padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
    }

    function stopRace() {
        clearInterval(timerInterval);
        clearInterval(raceInterval);
        
        const avatars = Array.from(document.querySelectorAll('.avatar'));
        const unfinished = avatars
            .filter(a => a.dataset.finished === 'false')
            .sort((a, b) => b.dataset.progress - a.dataset.progress);
        
        unfinished.forEach(a => {
            finishedParticipants.push({
                name: a.dataset.name,
                avatarContent: a.dataset.avatarContent
            });
        });
        showLeaderboard();
    }

    function showLeaderboard() {
        raceSection.classList.add('hidden');
        leaderboardSection.classList.remove('hidden');
        leaderboardList.innerHTML = '';
        finishedParticipants.forEach((p, i) => {
            const li = document.createElement('li');
            li.className = 'leaderboard-item';
            if (i === 0) li.classList.add('gold');
            else if (i === 1) li.classList.add('silver');
            else if (i === 2) li.classList.add('bronze');

            const filename = p.avatarContent.endsWith('.png') ? 
                p.avatarContent.split('/').pop().replace(/\.[^/.]+$/, "").replace(/^\d+-/, "") : "";

            li.innerHTML = `
                <span class="rank">${i + 1}.</span>
                <div class="avatar-thumb" style="${p.avatarContent.endsWith('.png') ? `background-image:url('${p.avatarContent}');border-radius:50%;background-size:cover;` : ''}" title="${filename}">
                    ${p.avatarContent.endsWith('.png') ? '' : p.avatarContent}
                </div>
                <span class="name">${p.name}</span>
            `;
            leaderboardList.appendChild(li);
        });
    }

    if (startRaceBtn) startRaceBtn.addEventListener('click', startRace);
    if (stopRaceBtn) stopRaceBtn.addEventListener('click', stopRace);
    if (resetRaceBtn) {
        resetRaceBtn.addEventListener('click', () => {
            leaderboardSection.classList.add('hidden');
            setupSection.classList.remove('hidden');
        });
    }

    // Final UI Sync
    updateParticipantList();
    updateProfileSelects();
    console.log("App initialization complete.");
});
