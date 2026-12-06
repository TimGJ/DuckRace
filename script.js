console.log("Script File Parse Start (v2026-12-06-1515)...");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM content loaded. Starting script initialization (v2026-12-06-1515)...");

    const versionDisplay = document.getElementById('debug-version');
    if (versionDisplay) {
        versionDisplay.textContent += " | JS Loaded: Yes";
        versionDisplay.style.color = "green";
    }

    // Force alert on start to verify JS is running and can interact with UI
    // alert("Script Initialization Starting (v2026-12-06-1515)");

    window.onerror = function(message, source, lineno, colno, error) {
        console.error("GLOBAL ERROR CAUGHT:", message, "at", source, ":", lineno, ":", colno);
        alert("A script error occurred. Please check the console (F12). Error: " + message);
        return false;
    };
    const participantList = document.getElementById('participant-list');
    const themeSelect = document.getElementById('theme-select');
    const durationInput = document.getElementById('duration');
    const startRaceBtn = document.getElementById('start-race');
    const stopRaceBtn = document.getElementById('stop-race');
    const resetRaceBtn = document.getElementById('reset-race');

    console.log("Initializing Profile Manager UI elements...");
    const profileSelect = document.getElementById('profile-select');
    const createProfileBtn = document.getElementById('create-profile-btn');
    const modifyProfileBtn = document.getElementById('modify-profile-btn');
    const deleteProfileBtn = document.getElementById('delete-profile-btn');
    const profileModal = document.getElementById('profile-modal');
    const modalProfileSelect = document.getElementById('modal-profile-select');
    const modalProfileName = document.getElementById('modal-profile-name');
    const modalParticipantArea = document.getElementById('modal-participant-area');
    const modalSaveProfileBtn = document.getElementById('modal-save-profile');
    const modalDeleteProfileBtn = document.getElementById('modal-delete-profile');
    const modalCloseBtn = document.getElementById('modal-close');

    if (!createProfileBtn) console.error("CRITICAL: create-profile-btn not found in DOM");
    if (!modifyProfileBtn) console.error("CRITICAL: modify-profile-btn not found in DOM");
    if (!profileModal) console.error("CRITICAL: profile-modal not found in DOM");
    if (!modalSaveProfileBtn) console.error("CRITICAL: modal-save-profile not found in DOM");

    const setupSection = document.getElementById('setup-section');
    const raceSection = document.getElementById('race-section');
    const leaderboardSection = document.getElementById('leaderboard-section');

    const timerDisplay = document.getElementById('timer-display');
    const participantsContainer = document.getElementById('participants-container');
    const leaderboardList = document.getElementById('leaderboard-list');

    let participants = [];
    let profiles = {};
    try {
        participants = JSON.parse(localStorage.getItem('duckRaceParticipants')) || [];
        profiles = JSON.parse(localStorage.getItem('duckRaceProfiles')) || {};
    } catch (e) {
        console.error("Failed to load data from localStorage", e);
    }
    let raceInterval = null;
    let timerInterval = null;
    let remainingTime = 0;
    let finishedParticipants = []; // Array of { name, avatarContent }

    const themes = {
        celebrity_ducks: [
            'celebrity_ducks/001-donald-trump.png', 'celebrity_ducks/002-george-clooney.png', 'celebrity_ducks/003-king-charles-iii.png', 'celebrity_ducks/004-barack-obama.png', 'celebrity_ducks/005-dolly-parton.png', 'celebrity_ducks/006-oprah-winfrey.png', 'celebrity_ducks/007-elton-john.png', 'celebrity_ducks/008-taylor-swift.png', 'celebrity_ducks/009-beyonce.png', 'celebrity_ducks/010-snoop-dogg.png', 'celebrity_ducks/011-dwayne-johnson.png', 'celebrity_ducks/012-gordon-ramsay.png', 'celebrity_ducks/013-david-beckham.png', 'celebrity_ducks/014-serena-williams.png', 'celebrity_ducks/015-keanu-reeves.png', 'celebrity_ducks/016-adele.png', 'celebrity_ducks/017-rihanna.png', 'celebrity_ducks/018-lady-gaga.png', 'celebrity_ducks/019-ed-sheeran.png', 'celebrity_ducks/020-billie-eilish.png', 'celebrity_ducks/021-freddie-mercury.png', 'celebrity_ducks/022-elvis-presley.png', 'celebrity_ducks/023-prince.png', 'celebrity_ducks/024-david-bowie.png', 'celebrity_ducks/025-michael-jackson.png', 'celebrity_ducks/026-charlie-chaplin.png', 'celebrity_ducks/027-marilyn-monroe.png', 'celebrity_ducks/028-audrey-hepburn.png', 'celebrity_ducks/029-lucille-ball.png', 'celebrity_ducks/030-buster-keaton.png', 'celebrity_ducks/031-bruce-lee.png', 'celebrity_ducks/032-james-dean.png', 'celebrity_ducks/033-marlon-brando.png', 'celebrity_ducks/034-elizabeth-taylor.png', 'celebrity_ducks/035-judy-garland.png', 'celebrity_ducks/036-cary-grant.png', 'celebrity_ducks/037-katharine-hepburn.png', 'celebrity_ducks/038-gene-kelly.png', 'celebrity_ducks/039-fred-astaire.png', 'celebrity_ducks/040-ginger-rogers.png', 'celebrity_ducks/041-robin-williams.png', 'celebrity_ducks/042-betty-white.png', 'celebrity_ducks/043-sean-connery.png', 'celebrity_ducks/044-carrie-fisher.png', 'celebrity_ducks/045-christopher-lee.png', 'celebrity_ducks/046-alan-rickman.png', 'celebrity_ducks/047-maggie-smith.png', 'celebrity_ducks/048-james-earl-jones.png', 'celebrity_ducks/049-angela-lansbury.png', 'celebrity_ducks/050-ian-mckellen.png', 'celebrity_ducks/051-lionel-messi.png', 'celebrity_ducks/052-cristiano-ronaldo.png', 'celebrity_ducks/053-usain-bolt.png', 'celebrity_ducks/054-simone-biles.png', 'celebrity_ducks/055-lewis-hamilton.png', 'celebrity_ducks/056-shaquille-o-neal.png', 'celebrity_ducks/057-michael-jordan.png', 'celebrity_ducks/058-lebron-james.png', 'celebrity_ducks/059-tiger-woods.png', 'celebrity_ducks/060-roger-federer.png', 'celebrity_ducks/061-rafael-nadal.png', 'celebrity_ducks/062-andy-murray.png', 'celebrity_ducks/063-mo-farah.png', 'celebrity_ducks/064-jessica-ennis-hill.png', 'celebrity_ducks/065-naomi-osaka.png', 'celebrity_ducks/066-stephen-curry.png', 'celebrity_ducks/067-mike-tyson.png', 'celebrity_ducks/068-muhammad-ali.png', 'celebrity_ducks/069-ronda-rousey.png', 'celebrity_ducks/070-lando-norris.png', 'celebrity_ducks/071-greta-thunberg.png', 'celebrity_ducks/072-stephen-hawking.png', 'celebrity_ducks/073-albert-einstein.png', 'celebrity_ducks/074-david-attenborough.png', 'celebrity_ducks/075-steve-irwin.png', 'celebrity_ducks/076-shakira.png', 'celebrity_ducks/077-jennifer-lopez.png', 'celebrity_ducks/078-bruno-mars.png', 'celebrity_ducks/079-harry-styles.png', 'celebrity_ducks/080-dua-lipa.png', 'celebrity_ducks/081-paul-mccartney.png', 'celebrity_ducks/082-ringo-starr.png', 'celebrity_ducks/083-mick-jagger.png', 'celebrity_ducks/084-stevie-wonder.png', 'celebrity_ducks/085-tina-turner.png', 'celebrity_ducks/086-whitney-houston.png', 'celebrity_ducks/087-mariah-carey.png', 'celebrity_ducks/088-cher.png', 'celebrity_ducks/089-celine-dion.png', 'celebrity_ducks/090-madonna.png', 'celebrity_ducks/091-prince-william.png', 'celebrity_ducks/092-catherine-princess-of-wales.png', 'celebrity_ducks/093-queen-elizabeth-ii.png', 'celebrity_ducks/094-rowan-atkinson.png', 'celebrity_ducks/095-ricky-gervais.png', 'celebrity_ducks/096-stephen-fry.png', 'celebrity_ducks/097-judi-dench.png', 'celebrity_ducks/098-daniel-craig.png', 'celebrity_ducks/099-idris-elba.png', 'celebrity_ducks/100-benedict-cumberbatch.png'
        ],
        celebrity_santas: [
            'celebrity_santas/001-donald-trump.png', 'celebrity_santas/002-george-clooney.png', 'celebrity_santas/003-king-charles-iii.png', 'celebrity_santas/004-barack-obama.png', 'celebrity_santas/005-dolly-parton.png', 'celebrity_santas/006-oprah-winfrey.png', 'celebrity_santas/007-elton-john.png', 'celebrity_santas/008-taylor-swift.png', 'celebrity_santas/009-beyonce.png', 'celebrity_santas/010-snoop-dogg.png', 'celebrity_santas/011-dwayne-johnson.png', 'celebrity_santas/012-gordon-ramsay.png', 'celebrity_santas/013-david-beckham.png', 'celebrity_santas/014-serena-williams.png', 'celebrity_santas/015-keanu-reeves.png', 'celebrity_santas/016-adele.png', 'celebrity_santas/017-rihanna.png', 'celebrity_santas/018-lady-gaga.png', 'celebrity_santas/019-ed-sheeran.png', 'celebrity_santas/020-billie-eilish.png', 'celebrity_santas/021-freddie-mercury.png', 'celebrity_santas/022-elvis-presley.png', 'celebrity_santas/023-prince.png', 'celebrity_santas/024-david-bowie.png', 'celebrity_santas/025-michael-jackson.png', 'celebrity_santas/026-charlie-chaplin.png', 'celebrity_santas/027-marilyn-monroe.png', 'celebrity_santas/028-audrey-hepburn.png', 'celebrity_santas/029-lucille-ball.png', 'celebrity_santas/030-buster-keaton.png', 'celebrity_santas/031-bruce-lee.png', 'celebrity_santas/032-james-dean.png', 'celebrity_santas/033-marlon-brando.png', 'celebrity_santas/034-elizabeth-taylor.png', 'celebrity_santas/035-judy-garland.png', 'celebrity_santas/036-cary-grant.png', 'celebrity_santas/037-katharine-hepburn.png', 'celebrity_santas/038-gene-kelly.png', 'celebrity_santas/039-fred-astaire.png', 'celebrity_santas/040-ginger-rogers.png', 'celebrity_santas/041-robin-williams.png', 'celebrity_santas/042-betty-white.png', 'celebrity_santas/043-sean-connery.png', 'celebrity_santas/044-carrie-fisher.png', 'celebrity_santas/045-christopher-lee.png', 'celebrity_santas/046-alan-rickman.png', 'celebrity_santas/047-maggie-smith.png', 'celebrity_santas/048-james-earl-jones.png', 'celebrity_santas/049-angela-lansbury.png', 'celebrity_santas/050-ian-mckellen.png', 'celebrity_santas/051-lionel-messi.png', 'celebrity_santas/052-cristiano-ronaldo.png', 'celebrity_santas/053-usain-bolt.png', 'celebrity_santas/054-simone-biles.png', 'celebrity_santas/055-lewis-hamilton.png', 'celebrity_santas/056-shaquille-o-neal.png', 'celebrity_santas/057-michael-jordan.png', 'celebrity_santas/058-lebron-james.png', 'celebrity_santas/059-tiger-woods.png', 'celebrity_santas/060-roger-federer.png', 'celebrity_santas/061-rafael-nadal.png', 'celebrity_santas/062-andy-murray.png', 'celebrity_santas/063-mo-farah.png', 'celebrity_santas/064-jessica-ennis-hill.png', 'celebrity_santas/065-naomi-osaka.png', 'celebrity_santas/066-stephen-curry.png', 'celebrity_santas/067-mike-tyson.png', 'celebrity_santas/068-muhammad-ali.png', 'celebrity_santas/069-ronda-rousey.png', 'celebrity_santas/070-lando-norris.png', 'celebrity_santas/071-greta-thunberg.png', 'celebrity_santas/072-stephen-hawking.png', 'celebrity_santas/073-albert-einstein.png', 'celebrity_santas/074-david-attenborough.png', 'celebrity_santas/075-steve-irwin.png', 'celebrity_santas/076-shakira.png', 'celebrity_santas/077-jennifer-lopez.png', 'celebrity_santas/078-bruno-mars.png', 'celebrity_santas/079-harry-styles.png', 'celebrity_santas/080-dua-lipa.png', 'celebrity_santas/081-paul-mccartney.png', 'celebrity_santas/082-ringo-starr.png', 'celebrity_santas/083-mick-jagger.png', 'celebrity_santas/084-stevie-wonder.png', 'celebrity_santas/085-tina-turner.png', 'celebrity_santas/086-whitney-houston.png', 'celebrity_santas/087-mariah-carey.png', 'celebrity_santas/088-cher.png', 'celebrity_santas/089-celine-dion.png', 'celebrity_santas/090-madonna.png', 'celebrity_santas/091-prince-william.png', 'celebrity_santas/092-catherine-princess-of-wales.png', 'celebrity_santas/093-queen-elizabeth-ii.png', 'celebrity_santas/094-rowan-atkinson.png', 'celebrity_santas/095-ricky-gervais.png', 'celebrity_santas/096-stephen-fry.png', 'celebrity_santas/097-judi-dench.png', 'celebrity_santas/098-daniel-craig.png', 'celebrity_santas/099-idris-elba.png', 'celebrity_santas/100-benedict-cumberbatch.png'
        ]
    };

    function shuffle(array) {
        let currentIndex = array.length;
        while (currentIndex != 0) {
            let randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }

    function updateParticipantList() {
        participantList.innerHTML = '';
        participants.forEach((name, index) => {
            const li = document.createElement('li');
            
            const nameSpan = document.createElement('span');
            nameSpan.textContent = name;
            nameSpan.className = 'participant-name-text';
            li.appendChild(nameSpan);

            const btnGroup = document.createElement('div');
            btnGroup.className = 'btn-group';

            const editBtn = document.createElement('button');
            editBtn.textContent = '✎';
            editBtn.className = 'edit-btn';
            editBtn.onclick = () => {
                const newName = prompt('Edit participant name:', name);
                if (newName && newName.trim()) {
                    participants[index] = newName.trim();
                    saveParticipants();
                    updateParticipantList();
                }
            };
            btnGroup.appendChild(editBtn);

            const removeBtn = document.createElement('button');
            removeBtn.textContent = '✖';
            removeBtn.className = 'remove-btn';
            removeBtn.onclick = () => {
                participants.splice(index, 1);
                saveParticipants();
                updateParticipantList();
            };
            btnGroup.appendChild(removeBtn);

            li.appendChild(btnGroup);
            participantList.appendChild(li);
        });
        saveParticipants();
    }

    function updateProfileSelects() {
        const options = '<option value="">-- Select Profile --</option>';
        const profileNames = Object.keys(profiles);
        
        profileSelect.innerHTML = options + profileNames.map(name => `<option value="${name}">${name}</option>`).join('');
        modalProfileSelect.innerHTML = '<option value="">-- Create New Profile --</option>' + profileNames.map(name => `<option value="${name}">${name}</option>`).join('');
    }

    function saveProfiles() {
        localStorage.setItem('duckRaceProfiles', JSON.stringify(profiles));
    }

    if (createProfileBtn) {
        createProfileBtn.addEventListener('click', (e) => {
            console.log("Create profile clicked", e);
            // alert("Create Profile Button Clicked!");
            modalProfileSelect.value = '';
            modalProfileName.value = '';
            modalParticipantArea.value = '';
            modalDeleteProfileBtn.classList.add('hidden');
            profileModal.classList.remove('hidden');
            console.log("Modal classList after removal:", profileModal.classList);
            modalProfileName.focus();
        });
    }

    if (modifyProfileBtn) {
        modifyProfileBtn.addEventListener('click', (e) => {
            console.log("Modify profile clicked", e);
            // alert("Modify Profile Button Clicked!");
            const selected = profileSelect.value;
            if (!selected) {
                alert('Please select a profile to modify.');
                return;
            }
            modalProfileSelect.value = selected;
            modalProfileName.value = selected;
            modalParticipantArea.value = profiles[selected].join('\n');
            modalDeleteProfileBtn.classList.remove('hidden');
            profileModal.classList.remove('hidden');
        });
    }

    if (deleteProfileBtn) {
        deleteProfileBtn.addEventListener('click', () => {
            const selected = profileSelect.value;
            if (!selected) {
                alert('Please select a profile to delete.');
                return;
            }
            if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
                delete profiles[selected];
                saveProfiles();
                updateProfileSelects();
                profileSelect.value = '';
                participants = [];
                saveParticipants();
                updateParticipantList();
            }
        });
    }

    if (modalProfileSelect) {
        modalProfileSelect.addEventListener('change', () => {
            const selected = modalProfileSelect.value;
            if (selected && profiles[selected]) {
                modalProfileName.value = selected;
                modalParticipantArea.value = profiles[selected].join('\n');
                modalDeleteProfileBtn.classList.remove('hidden');
            } else {
                modalProfileName.value = '';
                modalParticipantArea.value = participants.join('\n');
                modalDeleteProfileBtn.classList.add('hidden');
            }
        });
    }

    if (modalSaveProfileBtn) {
        modalSaveProfileBtn.addEventListener('click', () => {
            const name = modalProfileName.value.trim();
            const text = modalParticipantArea.value.trim();
            const names = text.split('\n').map(n => n.trim()).filter(n => n.length > 0).slice(0, 20);

            if (!name) {
                alert('Please enter a profile name.');
                return;
            }
            if (names.length === 0) {
                alert('Please enter at least one participant.');
                return;
            }

            profiles[name] = names;
            saveProfiles();
            updateProfileSelects();
            
            // Auto-load the saved profile
            participants = [...names];
            profileSelect.value = name;
            saveParticipants();
            updateParticipantList();
            
            profileModal.classList.add('hidden');
            alert(`Profile "${name}" saved and loaded!`);
        });
    }

    if (modalDeleteProfileBtn) {
        modalDeleteProfileBtn.addEventListener('click', () => {
            const selected = modalProfileSelect.value;
            if (selected && profiles[selected]) {
                if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
                    delete profiles[selected];
                    saveProfiles();
                    updateProfileSelects();
                    modalProfileSelect.value = '';
                    modalProfileName.value = '';
                    modalDeleteProfileBtn.classList.add('hidden');
                }
            }
        });
    }

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => {
            profileModal.classList.add('hidden');
        });
    }

    if (profileSelect) {
        profileSelect.addEventListener('change', () => {
            const selected = profileSelect.value;
            if (selected && profiles[selected]) {
                participants = [...profiles[selected]];
                saveParticipants();
                updateParticipantList();
            }
        });
    }

    function saveParticipants() {
        localStorage.setItem('duckRaceParticipants', JSON.stringify(participants));
    }

    function startRace() {
        if (participants.length === 0) {
            alert('Add some participants first!');
            return;
        }

        setupSection.classList.add('hidden');
        raceSection.classList.remove('hidden');
        leaderboardSection.classList.add('hidden');

        const selectedTheme = themeSelect.value;
        const raceTrack = document.getElementById('race-track');
        raceTrack.className = `theme-${selectedTheme}`;

        const duration = parseInt(durationInput.value);
        remainingTime = duration;
        updateTimerDisplay();

        finishedParticipants = [];
        participantsContainer.innerHTML = '';

        const availableAvatars = shuffle([...themes[selectedTheme]]);

        participants.forEach((name, index) => {
            const lane = document.createElement('div');
            lane.className = 'participant-lane';
            
            const avatar = document.createElement('div');
            avatar.className = 'avatar';
            const avatarContent = availableAvatars[index % availableAvatars.length];
            
            avatar.dataset.avatarContent = avatarContent; // Store for leaderboard

            if (avatarContent.endsWith('.png')) {
                avatar.style.backgroundImage = `url('${avatarContent}')`;
                avatar.textContent = '';
                avatar.style.borderRadius = '50%';
                avatar.style.backgroundSize = 'cover';
            } else {
                avatar.textContent = avatarContent;
                avatar.style.backgroundImage = '';
            }
            
            avatar.style.left = 'calc(0% - 24px)';
            
            const label = document.createElement('div');
            label.className = 'avatar-label';
            label.textContent = name;
            
            avatar.appendChild(label);
            lane.appendChild(avatar);
            participantsContainer.appendChild(lane);

            // Store progress
            avatar.dataset.progress = 0;
            avatar.dataset.name = name;
            avatar.dataset.finished = 'false';
        });

        timerInterval = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();
            if (remainingTime <= 0) {
                stopRace();
            }
        }, 1000);

        raceInterval = setInterval(() => {
            const avatars = document.querySelectorAll('.avatar');
            let allFinished = true;

            // Sort by progress for finish line ranking
            const racingAvatars = Array.from(avatars).filter(a => a.dataset.finished === 'false');
            
            avatars.forEach(avatar => {
                if (avatar.dataset.finished === 'true') return;
                
                allFinished = false;
                let progress = parseFloat(avatar.dataset.progress);
                
                // Random speed with a bit of variation to make it look natural
                // Step calculation: we want to finish roughly within 'duration' seconds.
                // Race interval is 100ms, so 10 steps per second.
                // Total steps = duration * 10.
                // Average step = 100 / (duration * 10).
                const baseStep = 10 / duration;
                const step = (Math.random() * baseStep) + (Math.random() * baseStep);
                progress += step;
                
                if (progress >= 100) {
                    progress = 100;
                    avatar.dataset.finished = 'true';
                    finishedParticipants.push({
                        name: avatar.dataset.name,
                        avatarContent: avatar.dataset.avatarContent
                    });
                }
                
                avatar.dataset.progress = progress;
                avatar.style.left = `calc(${progress}% - 24px)`; // Offset for avatar width
            });

            if (allFinished) {
                stopRace();
            }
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
        
        // Add remaining participants who didn't finish to the leaderboard in their current order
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
        finishedParticipants.forEach((participant, index) => {
            const li = document.createElement('li');
            li.className = 'leaderboard-item';
            
            if (index === 0) li.classList.add('gold');
            else if (index === 1) li.classList.add('silver');
            else if (index === 2) li.classList.add('bronze');

            const rank = document.createElement('span');
            rank.className = 'rank';
            rank.textContent = `${index + 1}.`;
            
            const avatarThumb = document.createElement('div');
            avatarThumb.className = 'avatar-thumb';
            
            if (participant.avatarContent.endsWith('.png')) {
                avatarThumb.style.backgroundImage = `url('${participant.avatarContent}')`;
                avatarThumb.style.borderRadius = '50%';
                avatarThumb.style.backgroundSize = 'cover';
                
                // Extract filename without extension and leading numbers for hover tip
                const filename = participant.avatarContent.split('/').pop().replace(/\.[^/.]+$/, "").replace(/^\d+-/, "");
                avatarThumb.title = filename;
            } else {
                avatarThumb.textContent = participant.avatarContent;
            }

            const nameSpan = document.createElement('span');
            nameSpan.className = 'name';
            nameSpan.textContent = participant.name;

            li.appendChild(rank);
            li.appendChild(avatarThumb);
            li.appendChild(nameSpan);
            leaderboardList.appendChild(li);
        });
    }

    if (startRaceBtn) {
        startRaceBtn.addEventListener('click', startRace);
        console.log("Start Race button listener attached.");
    }
    if (stopRaceBtn) {
        stopRaceBtn.addEventListener('click', stopRace);
        console.log("Stop Race button listener attached.");
    }
    if (resetRaceBtn) {
        resetRaceBtn.addEventListener('click', () => {
            console.log("Reset Race button clicked.");
            leaderboardSection.classList.add('hidden');
            setupSection.classList.remove('hidden');
        });
        console.log("Reset Race button listener attached.");
    }

    updateParticipantList();
    updateProfileSelects();
    console.log("Script initialization complete.");
});
