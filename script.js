/**
 * Duck Race Timer - script.js
 * Version: 2026-12-07-lineup-1
 */

// --- Global State ---
var participants = [];
var profiles = Object.create(null);
var selectedProfile = '';
var editingProfile = '';
const maxParticipants = 20;
const profileStateKey = 'duckRaceState';
var raceInterval = null;
var timerInterval = null;
var remainingTime = 0;
var finishedParticipants = [];

// --- Debug Logger ---
function log(msg) {
    console.log(msg);
    var logEl = document.getElementById('debug-log');
    if (logEl) {
        var div = document.createElement('div');
        div.textContent = new Date().toLocaleTimeString() + ": " + msg;
        logEl.appendChild(div);
        logEl.scrollTop = logEl.scrollHeight;
    }
}

window.onerror = function(msg, url, lineNo, columnNo, error) {
    log("Global Error: " + msg + " at line " + lineNo);
    return false;
};

// --- Helper to get elements dynamically ---
function getEl(id) {
    var el = document.getElementById(id);
    if (!el) log("Warning: Element not found: " + id);
    return el;
}

// --- Participant Profiles ---
function showProfileMessage(id, message) {
    const element = getEl(id);
    element.textContent = message;
    element.hidden = !message;
}

function readStoredValue(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch (error) {
        log('Could not read ' + key + ': ' + error.message);
        return null;
    }
}

function normalizeParticipants(names) {
    if (!Array.isArray(names)) return [];
    return names.filter(name => typeof name === 'string')
        .map(name => name.trim())
        .filter(Boolean)
        .slice(0, maxParticipants);
}

function loadProfileState() {
    const saved = readStoredValue(profileStateKey);
    const savedProfiles = saved ? saved.profiles : readStoredValue('duckRaceProfiles');
    const savedParticipants = saved ? saved.participants : readStoredValue('duckRaceParticipants');

    for (const [name, names] of Object.entries(savedProfiles || {})) {
        const roster = normalizeParticipants(names);
        if (name && roster.length) profiles[name] = roster;
    }
    participants = normalizeParticipants(savedParticipants);
    if (saved && Object.hasOwn(profiles, saved.selectedProfile)) {
        selectedProfile = saved.selectedProfile;
    }
}

function saveProfileState(nextProfiles, nextParticipants, nextSelection) {
    const errorTarget = getEl('profile-modal').open ? 'profile-form-error' : 'profile-status';
    try {
        localStorage.setItem(profileStateKey, JSON.stringify({
            profiles: nextProfiles,
            participants: nextParticipants,
            selectedProfile: nextSelection
        }));
    } catch (error) {
        log('Storage save error: ' + error.message);
        showProfileMessage(errorTarget, 'Could not save changes in this browser. Check that browser storage is available and try again.');
        return false;
    }

    profiles = nextProfiles;
    participants = nextParticipants;
    selectedProfile = nextSelection;
    showProfileMessage('profile-status', '');
    updateProfileDropdown();
    updateParticipantList();
    return true;
}

function updateParticipantList() {
    const list = getEl('participant-list');
    list.replaceChildren();

    participants.forEach((name, index) => {
        const item = document.createElement('li');
        item.innerHTML = '<span class="participant-name-text"></span>' +
            '<div class="btn-group">' +
            '<button type="button" class="edit-btn" title="Edit">✎</button>' +
            '<button type="button" class="remove-btn" title="Remove">✖</button>' +
            '</div>';
        item.querySelector('.participant-name-text').textContent = name;

        const edit = item.querySelector('.edit-btn');
        edit.setAttribute('aria-label', 'Edit ' + name);
        edit.addEventListener('click', () => {
            const newName = prompt('Edit participant name:', name)?.trim();
            if (!newName) return;

            const roster = participants.slice();
            roster[index] = newName;
            if (saveProfileState(profiles, roster, selectedProfile)) {
                list.children[index].querySelector('.edit-btn').focus();
            }
        });

        const remove = item.querySelector('.remove-btn');
        remove.setAttribute('aria-label', 'Remove ' + name);
        remove.addEventListener('click', () => {
            const roster = participants.filter((_, participantIndex) => participantIndex !== index);
            if (saveProfileState(profiles, roster, selectedProfile)) {
                const nextItem = list.children[index] || list.lastElementChild;
                (nextItem ? nextItem.querySelector('.remove-btn') : getEl('profile-select')).focus();
            }
        });

        list.appendChild(item);
    });
}

function updateProfileDropdown() {
    const select = getEl('profile-select');
    select.replaceChildren(new Option('-- Select Profile --', ''));
    Object.keys(profiles).sort().forEach(name => select.add(new Option(name, name)));
    select.value = selectedProfile;
    getEl('modify-profile-btn').disabled = !selectedProfile;
    getEl('delete-profile-btn').disabled = !selectedProfile;
}

function selectProfile(event) {
    const name = event.target.value;
    const roster = name ? profiles[name].slice() : participants;
    if (saveProfileState(profiles, roster, name)) {
        if (name) log('Profile selected: ' + name);
    } else {
        event.target.value = selectedProfile;
    }
}

function openProfileDialog(name) {
    editingProfile = name;
    getEl('profile-modal-title').textContent = name ? 'Modify Profile' : 'Create Profile';
    getEl('modal-profile-name').value = name;
    getEl('modal-participant-area').value = name ? profiles[name].join('\n') : '';
    showProfileMessage('profile-form-error', '');
    getEl('profile-modal').showModal();
    log(name ? 'Editing profile: ' + name : 'Creating a profile.');
}

function saveProfile(event) {
    event.preventDefault();
    const nameInput = getEl('modal-profile-name');
    const area = getEl('modal-participant-area');
    const name = nameInput.value.trim();
    const roster = area.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    showProfileMessage('profile-form-error', '');

    if (!name || (name !== editingProfile && Object.hasOwn(profiles, name))) {
        showProfileMessage('profile-form-error', name ? 'A profile with that name already exists.' : 'Enter a profile name.');
        nameInput.focus();
        return;
    }

    if (!roster.length || roster.length > maxParticipants) {
        showProfileMessage('profile-form-error', 'Enter between 1 and ' + maxParticipants + ' participant names.');
        area.focus();
        return;
    }

    const nextProfiles = Object.assign(Object.create(null), profiles);
    if (editingProfile && editingProfile !== name) delete nextProfiles[editingProfile];
    nextProfiles[name] = roster;

    if (saveProfileState(nextProfiles, roster.slice(), name)) {
        getEl('profile-modal').close();
        log('Profile saved: ' + name);
    }
}

function deleteSelectedProfile() {
    if (!selectedProfile || !confirm("Delete profile '" + selectedProfile + "'?")) return;
    const name = selectedProfile;
    const nextProfiles = Object.assign(Object.create(null), profiles);
    delete nextProfiles[name];

    if (saveProfileState(nextProfiles, [], '')) {
        getEl('profile-select').focus();
        log('Profile deleted: ' + name);
    }
}

function resetAppState() {
    if (!confirm('Delete all Duck Race profiles and participant lists saved in this browser?')) return;
    try {
        localStorage.removeItem('duckRaceProfiles');
        localStorage.removeItem('duckRaceParticipants');
        localStorage.removeItem(profileStateKey);
        location.reload();
    } catch (error) {
        log('Storage reset error: ' + error.message);
        showProfileMessage('profile-status', 'Could not reset Duck Race storage in this browser.');
    }
}

// --- Theme Data ---
var themes = {
    celebrity_ducks: [
            'celebrity_ducks/001-donald-trump.png', 'celebrity_ducks/002-george-clooney.png', 'celebrity_ducks/003-king-charles-iii.png', 'celebrity_ducks/004-barack-obama.png', 'celebrity_ducks/005-dolly-parton.png', 'celebrity_ducks/006-oprah-winfrey.png', 'celebrity_ducks/007-elton-john.png', 'celebrity_ducks/008-taylor-swift.png', 'celebrity_ducks/009-beyonce.png', 'celebrity_ducks/010-snoop-dogg.png', 'celebrity_ducks/011-dwayne-johnson.png', 'celebrity_ducks/012-gordon-ramsay.png', 'celebrity_ducks/013-david-beckham.png', 'celebrity_ducks/014-serena-williams.png', 'celebrity_ducks/015-keanu-reeves.png', 'celebrity_ducks/016-adele.png', 'celebrity_ducks/017-rihanna.png', 'celebrity_ducks/018-lady-gaga.png', 'celebrity_ducks/019-ed-sheeran.png', 'celebrity_ducks/020-billie-eilish.png', 'celebrity_ducks/021-freddie-mercury.png', 'celebrity_ducks/022-elvis-presley.png', 'celebrity_ducks/023-prince.png', 'celebrity_ducks/024-david-bowie.png', 'celebrity_ducks/025-michael-jackson.png', 'celebrity_ducks/026-charlie-chaplin.png', 'celebrity_ducks/027-marilyn-monroe.png', 'celebrity_ducks/028-audrey-hepburn.png', 'celebrity_ducks/029-lucille-ball.png', 'celebrity_ducks/030-buster-keaton.png', 'celebrity_ducks/031-bruce-lee.png', 'celebrity_ducks/032-james-dean.png', 'celebrity_ducks/033-marlon-brando.png', 'celebrity_ducks/034-elizabeth-taylor.png', 'celebrity_ducks/035-judy-garland.png', 'celebrity_ducks/036-cary-grant.png', 'celebrity_ducks/037-katharine-hepburn.png', 'celebrity_ducks/038-gene-kelly.png', 'celebrity_ducks/039-fred-astaire.png', 'celebrity_ducks/040-ginger-rogers.png', 'celebrity_ducks/041-robin-williams.png', 'celebrity_ducks/042-betty-white.png', 'celebrity_ducks/043-sean-connery.png', 'celebrity_ducks/044-carrie-fisher.png', 'celebrity_ducks/045-christopher-lee.png', 'celebrity_ducks/046-alan-rickman.png', 'celebrity_ducks/047-maggie-smith.png', 'celebrity_ducks/048-james-earl-jones.png', 'celebrity_ducks/049-angela-lansbury.png', 'celebrity_ducks/050-ian-mckellen.png', 'celebrity_ducks/051-lionel-messi.png', 'celebrity_ducks/052-cristiano-ronaldo.png', 'celebrity_ducks/053-usain-bolt.png', 'celebrity_ducks/054-simone-biles.png', 'celebrity_ducks/055-lewis-hamilton.png', 'celebrity_ducks/056-shaquille-o-neal.png', 'celebrity_ducks/057-michael-jordan.png', 'celebrity_ducks/058-lebron-james.png', 'celebrity_ducks/059-tiger-woods.png', 'celebrity_ducks/060-roger-federer.png', 'celebrity_ducks/061-rafael-nadal.png', 'celebrity_ducks/062-andy-murray.png', 'celebrity_ducks/063-mo-farah.png', 'celebrity_ducks/064-jessica-ennis-hill.png', 'celebrity_ducks/065-naomi-osaka.png', 'celebrity_ducks/066-stephen-curry.png', 'celebrity_ducks/067-mike-tyson.png', 'celebrity_ducks/068-muhammad-ali.png', 'celebrity_ducks/069-ronda-rousey.png', 'celebrity_ducks/070-lando-norris.png', 'celebrity_ducks/071-greta-thunberg.png', 'celebrity_ducks/072-stephen-hawking.png', 'celebrity_ducks/073-albert-einstein.png', 'celebrity_ducks/074-david-attenborough.png', 'celebrity_ducks/075-steve-irwin.png', 'celebrity_ducks/076-shakira.png', 'celebrity_ducks/077-jennifer-lopez.png', 'celebrity_ducks/078-bruno-mars.png', 'celebrity_ducks/079-harry-styles.png', 'celebrity_ducks/080-dua-lipa.png', 'celebrity_ducks/081-paul-mccartney.png', 'celebrity_ducks/082-ringo-starr.png', 'celebrity_ducks/083-mick-jagger.png', 'celebrity_ducks/084-stevie-wonder.png', 'celebrity_ducks/085-tina-turner.png', 'celebrity_ducks/086-whitney-houston.png', 'celebrity_ducks/087-mariah-carey.png', 'celebrity_ducks/088-cher.png', 'celebrity_ducks/089-celine-dion.png', 'celebrity_ducks/090-madonna.png', 'celebrity_ducks/091-prince-william.png', 'celebrity_ducks/092-catherine-princess-of-wales.png', 'celebrity_ducks/093-queen-elizabeth-ii.png', 'celebrity_ducks/094-rowan-atkinson.png', 'celebrity_ducks/095-ricky-gervais.png', 'celebrity_ducks/096-stephen-fry.png', 'celebrity_ducks/097-judi-dench.png', 'celebrity_ducks/098-daniel-craig.png', 'celebrity_ducks/099-idris-elba.png', 'celebrity_ducks/100-benedict-cumberbatch.png'
        ],
        celebrity_santas: [
            'celebrity_santas/001-donald-trump.png', 'celebrity_santas/002-george-clooney.png', 'celebrity_santas/003-king-charles-iii.png', 'celebrity_santas/004-barack-obama.png', 'celebrity_santas/005-dolly-parton.png', 'celebrity_santas/006-oprah-winfrey.png', 'celebrity_santas/007-elton-john.png', 'celebrity_santas/008-taylor-swift.png', 'celebrity_santas/009-beyonce.png', 'celebrity_santas/010-snoop-dogg.png', 'celebrity_santas/011-dwayne-johnson.png', 'celebrity_santas/012-gordon-ramsay.png', 'celebrity_santas/013-david-beckham.png', 'celebrity_santas/014-serena-williams.png', 'celebrity_santas/015-keanu-reeves.png', 'celebrity_santas/016-adele.png', 'celebrity_santas/017-rihanna.png', 'celebrity_santas/018-lady-gaga.png', 'celebrity_santas/019-ed-sheeran.png', 'celebrity_santas/020-billie-eilish.png', 'celebrity_santas/021-freddie-mercury.png', 'celebrity_santas/022-elvis-presley.png', 'celebrity_santas/023-prince.png', 'celebrity_santas/024-david-bowie.png', 'celebrity_santas/025-michael-jackson.png', 'celebrity_santas/026-charlie-chaplin.png', 'celebrity_santas/027-marilyn-monroe.png', 'celebrity_santas/028-audrey-hepburn.png', 'celebrity_santas/029-lucille-ball.png', 'celebrity_santas/030-buster-keaton.png', 'celebrity_santas/031-bruce-lee.png', 'celebrity_santas/032-james-dean.png', 'celebrity_santas/033-marlon-brando.png', 'celebrity_santas/034-elizabeth-taylor.png', 'celebrity_santas/035-judy-garland.png', 'celebrity_santas/036-cary-grant.png', 'celebrity_santas/037-katharine-hepburn.png', 'celebrity_santas/038-gene-kelly.png', 'celebrity_santas/039-fred-astaire.png', 'celebrity_santas/040-ginger-rogers.png', 'celebrity_santas/041-robin-williams.png', 'celebrity_santas/042-betty-white.png', 'celebrity_santas/043-sean-connery.png', 'celebrity_santas/044-carrie-fisher.png', 'celebrity_santas/045-christopher-lee.png', 'celebrity_santas/046-alan-rickman.png', 'celebrity_santas/047-maggie-smith.png', 'celebrity_santas/048-james-earl-jones.png', 'celebrity_santas/049-angela-lansbury.png', 'celebrity_santas/050-ian-mckellen.png', 'celebrity_santas/051-lionel-messi.png', 'celebrity_santas/052-cristiano-ronaldo.png', 'celebrity_santas/053-usain-bolt.png', 'celebrity_santas/054-simone-biles.png', 'celebrity_santas/055-lewis-hamilton.png', 'celebrity_santas/056-shaquille-o-neal.png', 'celebrity_santas/057-michael-jordan.png', 'celebrity_santas/058-lebron-james.png', 'celebrity_santas/059-tiger-woods.png', 'celebrity_santas/060-roger-federer.png', 'celebrity_santas/061-rafael-nadal.png', 'celebrity_santas/062-andy-murray.png', 'celebrity_santas/063-mo-farah.png', 'celebrity_santas/064-jessica-ennis-hill.png', 'celebrity_santas/065-naomi-osaka.png', 'celebrity_santas/066-stephen-curry.png', 'celebrity_santas/067-mike-tyson.png', 'celebrity_santas/068-muhammad-ali.png', 'celebrity_santas/069-ronda-rousey.png', 'celebrity_santas/070-lando-norris.png', 'celebrity_santas/071-greta-thunberg.png', 'celebrity_santas/072-stephen-hawking.png', 'celebrity_santas/073-albert-einstein.png', 'celebrity_santas/074-david-attenborough.png', 'celebrity_santas/075-steve-irwin.png', 'celebrity_santas/076-shakira.png', 'celebrity_santas/077-jennifer-lopez.png', 'celebrity_santas/078-bruno-mars.png', 'celebrity_santas/079-harry-styles.png', 'celebrity_santas/080-dua-lipa.png', 'celebrity_santas/081-paul-mccartney.png', 'celebrity_santas/082-ringo-starr.png', 'celebrity_santas/083-mick-jagger.png', 'celebrity_santas/084-stevie-wonder.png', 'celebrity_santas/085-tina-turner.png', 'celebrity_santas/086-whitney-houston.png', 'celebrity_santas/087-mariah-carey.png', 'celebrity_santas/088-cher.png', 'celebrity_santas/089-celine-dion.png', 'celebrity_santas/090-madonna.png', 'celebrity_santas/091-prince-william.png', 'celebrity_santas/092-catherine-princess-of-wales.png', 'celebrity_santas/093-queen-elizabeth-ii.png', 'celebrity_santas/094-rowan-atkinson.png', 'celebrity_santas/095-ricky-gervais.png', 'celebrity_santas/096-stephen-fry.png', 'celebrity_santas/097-judi-dench.png', 'celebrity_santas/098-daniel-craig.png', 'celebrity_santas/099-idris-elba.png', 'celebrity_santas/100-benedict-cumberbatch.png'
        ]
    };

// --- Race Logic ---
function shuffle(array) {
    var currentIndex = array.length;
    while (currentIndex != 0) {
        var randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        var temp = array[currentIndex];
        array[currentIndex] = array[randomIndex];
        array[randomIndex] = temp;
    }
    return array;
}

function shuffleLanes(requireChange = false) {
    const container = getEl('participants-container');
    const currentOrder = Array.from(container.children);
    if (currentOrder.length < 2) return;

    const nextOrder = currentOrder.slice();
    do {
        shuffle(nextOrder);
    } while (requireChange && nextOrder.every((lane, index) => lane === currentOrder[index]));
    container.append(...nextOrder);
}

function lineUpRace() {
    if (participants.length === 0) {
        alert('Add some participants first!');
        return;
    }

    const durationInput = getEl('duration');
    if (!durationInput.reportValidity()) return;

    var selectedTheme = getEl('theme-select').value;
    getEl('race-track').className = 'theme-' + selectedTheme;

    remainingTime = durationInput.valueAsNumber || Number(durationInput.defaultValue);
    updateTimerDisplay();

    finishedParticipants = [];
    var container = getEl('participants-container');
    container.innerHTML = '';

    var availableAvatars = shuffle(themes[selectedTheme].slice());

    participants.forEach(function(name, index) {
        var lane = document.createElement('div');
        lane.className = 'participant-lane';
        
        var avatar = document.createElement('div');
        avatar.className = 'avatar';
        var avatarContent = availableAvatars[index % availableAvatars.length];
        avatar.dataset.avatarContent = avatarContent; 

        if (avatarContent.indexOf('.png') !== -1) {
            avatar.style.backgroundImage = "url('" + avatarContent + "')";
            avatar.style.borderRadius = '50%';
            avatar.style.backgroundSize = 'cover';
        } else {
            avatar.textContent = avatarContent;
        }
        
        var label = document.createElement('div');
        label.className = 'avatar-label';
        label.textContent = name;
        
        avatar.appendChild(label);
        lane.appendChild(avatar);
        container.appendChild(lane);

        avatar.dataset.progress = 0;
        avatar.dataset.name = name;
        avatar.dataset.finished = 'false';
    });

    shuffleLanes();
    getEl('shuffle-race').disabled = participants.length < 2;
    getEl('lineup-controls').classList.remove('hidden');
    getEl('stop-race').classList.add('hidden');
    getEl('setup-section').classList.add('hidden');
    getEl('race-section').classList.add('lining-up');
    getEl('race-section').classList.remove('hidden');
    getEl('start-race').focus({ preventScroll: true });
}

function startRace() {
    if (raceInterval !== null) return;

    const duration = remainingTime;
    getEl('race-section').classList.remove('lining-up');
    getEl('lineup-controls').classList.add('hidden');
    getEl('stop-race').classList.remove('hidden');
    getEl('stop-race').focus({ preventScroll: true });

    timerInterval = setInterval(function() {
        remainingTime--;
        updateTimerDisplay();
        if (remainingTime <= 0) stopRace();
    }, 1000);

    raceInterval = setInterval(function() {
        var avatars = document.querySelectorAll('.avatar');
        var allFinished = true;

        avatars.forEach(function(avatar) {
            if (avatar.dataset.finished === 'true') return;
            allFinished = false;
            var progress = parseFloat(avatar.dataset.progress);
            var baseStep = 10 / duration;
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
            avatar.style.left = progress + '%';
        });

        if (allFinished) stopRace();
    }, 100);
}

function updateTimerDisplay() {
    var mins = Math.floor(remainingTime / 60).toString();
    if (mins.length < 2) mins = '0' + mins;
    var secs = (remainingTime % 60).toString();
    if (secs.length < 2) secs = '0' + secs;
    getEl('timer-display').textContent = mins + ':' + secs;
}

function stopRace() {
    if (raceInterval === null) return;

    clearInterval(timerInterval);
    clearInterval(raceInterval);
    timerInterval = null;
    raceInterval = null;
    
    var avatars = Array.prototype.slice.call(document.querySelectorAll('.avatar'));
    var unfinished = avatars
        .filter(function(a) { return a.dataset.finished === 'false'; })
        .sort(function(a, b) { return parseFloat(b.dataset.progress) - parseFloat(a.dataset.progress); });
    
    unfinished.forEach(function(a) {
        finishedParticipants.push({
            name: a.dataset.name,
            avatarContent: a.dataset.avatarContent
        });
    });
    showLeaderboard();
}

function showLeaderboard() {
    getEl('race-section').classList.add('hidden');
    getEl('leaderboard-section').classList.remove('hidden');
    var listEl = getEl('leaderboard-list');
    listEl.innerHTML = '';
    finishedParticipants.forEach(function(p, i) {
        var li = document.createElement('li');
        li.className = 'leaderboard-item';
        if (i === 0) li.classList.add('gold');
        else if (i === 1) li.classList.add('silver');
        else if (i === 2) li.classList.add('bronze');

        var isPng = p.avatarContent.indexOf('.png') !== -1;
        var thumbStyle = isPng ? "background-image:url('" + p.avatarContent + "');border-radius:50%;background-size:cover;" : "";
        var filename = isPng ? p.avatarContent.split('/').pop().replace(/\.[^/.]+$/, "").replace(/^\d+-/, "") : "";

        li.innerHTML = '<span class="rank">' + (i + 1) + '.</span>' +
            '<div class="avatar-thumb" style="' + thumbStyle + '" title="' + filename + '">' +
            (isPng ? '' : p.avatarContent) +
            '</div>' +
            '<span class="name"></span>';
        li.querySelector('.name').textContent = p.name;
        listEl.appendChild(li);
    });
    getEl('reset-race').focus();
}

function resetRace() {
    getEl('leaderboard-section').classList.add('hidden');
    getEl('setup-section').classList.remove('hidden');
    getEl('line-up-race').focus();
}

// --- Initialization ---
loadProfileState();
updateProfileDropdown();
updateParticipantList();
getEl('profile-select').addEventListener('change', selectProfile);
getEl('create-profile-btn').addEventListener('click', () => openProfileDialog(''));
getEl('modify-profile-btn').addEventListener('click', () => openProfileDialog(selectedProfile));
getEl('delete-profile-btn').addEventListener('click', deleteSelectedProfile);
getEl('profile-form').addEventListener('submit', saveProfile);
getEl('modal-close').addEventListener('click', () => getEl('profile-modal').close());
getEl('reset-app-state').addEventListener('click', resetAppState);
getEl('line-up-race').addEventListener('click', lineUpRace);
getEl('shuffle-race').addEventListener('click', () => shuffleLanes(true));
getEl('start-race').addEventListener('click', startRace);
getEl('stop-race').addEventListener('click', stopRace);
getEl('reset-race').addEventListener('click', resetRace);
log('Duck Race ready (2026-12-07-lineup-1).');
