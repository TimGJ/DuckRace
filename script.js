console.log("Script File Parse Start (v2026-12-06-1615)...");

// Data state (must be global or accessible to all exposed functions)
let participants = [];
let profiles = {};

// Helper functions for state management
function saveProfiles() {
    console.log("Saving profiles to localStorage", profiles);
    localStorage.setItem('duckRaceProfiles', JSON.stringify(profiles));
}

function saveParticipants() {
    localStorage.setItem('duckRaceParticipants', JSON.stringify(participants));
}

// Global scope functions for inline onclick handlers
window.showModal = (visible) => {
    const modal = document.getElementById('profile-modal');
    console.log(`window.showModal called with visible=${visible}`);
    if (modal) {
        modal.style.display = visible ? 'flex' : 'none';
        if (visible) {
            const nameInput = document.getElementById('modal-profile-name');
            if (nameInput) setTimeout(() => nameInput.focus(), 100);
        }
    } else {
        console.error("CRITICAL: profile-modal not found!");
    }
};

window.modifyProfile = () => {
    console.log("window.modifyProfile called");
    const profileSelect = document.getElementById('profile-select');
    const modalProfileSelect = document.getElementById('modal-profile-select');
    const modalProfileName = document.getElementById('modal-profile-name');
    const modalParticipantArea = document.getElementById('modal-participant-area');
    const modalDeleteProfileBtn = document.getElementById('modal-delete-profile');
    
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
    if (modalDeleteProfileBtn) modalDeleteProfileBtn.style.display = 'inline-block';
    window.showModal(true);
};

window.saveProfile = () => {
    console.log("window.saveProfile called");
    const modalProfileName = document.getElementById('modal-profile-name');
    const modalParticipantArea = document.getElementById('modal-participant-area');
    const profileSelect = document.getElementById('profile-select');
    
    if (!modalProfileName || !modalParticipantArea) {
        console.error("Save failed: Elements not found");
        return;
    }
    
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
    
    // Trigger UI updates if initialization finished
    if (window.updateProfileSelects) window.updateProfileSelects();
    
    participants = [...names];
    if (profileSelect) profileSelect.value = name;
    if (window.updateParticipantList) window.updateParticipantList();
    
    window.showModal(false);
    alert(`Profile "${name}" saved and loaded!`);
};

window.deleteProfile = () => {
    const profileSelect = document.getElementById('profile-select');
    if (!profileSelect) return;
    const selected = profileSelect.value;
    if (!selected) {
        alert('Please select a profile to delete.');
        return;
    }
    if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
        delete profiles[selected];
        saveProfiles();
        if (window.updateProfileSelects) window.updateProfileSelects();
        profileSelect.value = '';
        participants = [];
        if (window.updateParticipantList) window.updateParticipantList();
    }
};

window.deleteModalProfile = () => {
    const modalProfileSelect = document.getElementById('modal-profile-select');
    const modalProfileName = document.getElementById('modal-profile-name');
    const modalDeleteProfileBtn = document.getElementById('modal-delete-profile');
    
    if (!modalProfileSelect) return;
    const selected = modalProfileSelect.value;
    if (selected && profiles[selected]) {
        if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
            delete profiles[selected];
            saveProfiles();
            if (window.updateProfileSelects) window.updateProfileSelects();
            if (modalProfileSelect) modalProfileSelect.value = '';
            if (modalProfileName) modalProfileName.value = '';
            if (modalDeleteProfileBtn) modalDeleteProfileBtn.style.display = 'none';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM content loaded. Starting script initialization (v2026-12-06-1615)...");

    const versionDisplay = document.getElementById('debug-version');
    if (versionDisplay) {
        versionDisplay.textContent = "Deployment ID: 2026-12-06-1615 | JS Loaded: Yes";
        versionDisplay.style.color = "green";
    }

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

    const profileSelect = document.getElementById('profile-select');
    const createProfileBtn = document.getElementById('create-profile-btn');
    const modifyProfileBtn = document.getElementById('modify-profile-btn');
    const deleteProfileBtn = document.getElementById('delete-profile-btn');
    const modalProfileSelect = document.getElementById('modal-profile-select');
    const modalProfileName = document.getElementById('modal-profile-name');
    const modalParticipantArea = document.getElementById('modal-participant-area');
    const modalSaveProfileBtn = document.getElementById('modal-save-profile');
    const modalDeleteProfileBtn = document.getElementById('modal-delete-profile');
    const modalCloseBtn = document.getElementById('modal-close');

    const setupSection = document.getElementById('setup-section');
    const raceSection = document.getElementById('race-section');
    const leaderboardSection = document.getElementById('leaderboard-section');

    const timerDisplay = document.getElementById('timer-display');
    const participantsContainer = document.getElementById('participants-container');
    const leaderboardList = document.getElementById('leaderboard-list');

    try {
        participants = JSON.parse(localStorage.getItem('duckRaceParticipants')) || [];
        profiles = JSON.parse(localStorage.getItem('duckRaceProfiles')) || {};
    } catch (e) {
        console.error("Failed to load data from localStorage", e);
    }

    let raceInterval = null;
    let timerInterval = null;
    let remainingTime = 0;
    let finishedParticipants = [];

    const themes = {
        celebrity_ducks: [
            'celebrity_ducks/001-King Charles III.png', 'celebrity_ducks/002-Brad Pitt.png', 'celebrity_ducks/003-Donald Trump.png', 'celebrity_ducks/004-Taylor Swift.png', 'celebrity_ducks/005-Elon Musk.png', 'celebrity_ducks/006-Boris Johnson.png', 'celebrity_ducks/007-Vladimir Putin.png', 'celebrity_ducks/008-Greta Thunberg.png', 'celebrity_ducks/009-Keir Starmer.png', 'celebrity_ducks/010-Rishi Sunak.png', 'celebrity_ducks/011-Joe Biden.png', 'celebrity_ducks/012-Kim Kardashian.png', 'celebrity_ducks/013-Cristiano Ronaldo.png', 'celebrity_ducks/014-Lionel Messi.png', 'celebrity_ducks/015-Oprah Winfrey.png', 'celebrity_ducks/016-Bill Gates.png', 'celebrity_ducks/017-Mark Zuckerberg.png', 'celebrity_ducks/018-Jeff Bezos.png', 'celebrity_ducks/019-Pope Francis.png', 'celebrity_ducks/020-David Beckham.png', 'celebrity_ducks/021-Serena Williams.png', 'celebrity_ducks/022-Lewis Hamilton.png', 'celebrity_ducks/023-Tom Cruise.png', 'celebrity_ducks/024-Leonardo DiCaprio.png', 'celebrity_ducks/025-Angelina Jolie.png', 'celebrity_ducks/026-Meryl Streep.png', 'celebrity_ducks/027-Beyoncé.png', 'celebrity_ducks/028-Ed Sheeran.png', 'celebrity_ducks/029-Adele.png', 'celebrity_ducks/030-Harry Styles.png', 'celebrity_ducks/031-Prince Harry.png', 'celebrity_ducks/032-Meghan Markle.png', 'celebrity_ducks/033-William Prince of Wales.png', 'celebrity_ducks/034-Catherine Princess of Wales.png', 'celebrity_ducks/035-Gordon Ramsay.png', 'celebrity_ducks/036-Jeremy Clarkson.png', 'celebrity_ducks/037-David Attenborough.png', 'celebrity_ducks/038-Stephen Fry.png', 'celebrity_ducks/039-Ricky Gervais.png', 'celebrity_ducks/040-J.K. Rowling.png', 'celebrity_ducks/041-Paul McCartney.png', 'celebrity_ducks/042-Mick Jagger.png', 'celebrity_ducks/043-Elton John.png', 'celebrity_ducks/044-Madonna.png', 'celebrity_ducks/045-Lady Gaga.png', 'celebrity_ducks/046-Justin Bieber.png', 'celebrity_ducks/047-Rihanna.png', 'celebrity_ducks/048-Drake.png', 'celebrity_ducks/049-Kanye West.png', 'celebrity_ducks/050-Tiger Woods.png', 'celebrity_ducks/051-Roger Federer.png', 'celebrity_ducks/052-Rafael Nadal.png', 'celebrity_ducks/053-Novak Djokovic.png', 'celebrity_ducks/054-Usain Bolt.png', 'celebrity_ducks/055-Michael Jordan.png', 'celebrity_ducks/056-LeBron James.png', 'celebrity_ducks/057-Tom Brady.png', 'celebrity_ducks/058-Dwayne Johnson.png', 'celebrity_ducks/059-Will Smith.png', 'celebrity_ducks/060-Jennifer Aniston.png', 'celebrity_ducks/061-Julia Roberts.png', 'celebrity_ducks/062-George Clooney.png', 'celebrity_ducks/063-Harrison Ford.png', 'celebrity_ducks/064-Robert De Niro.png', 'celebrity_ducks/065-Al Pacino.png', 'celebrity_ducks/066-Morgan Freeman.png', 'celebrity_ducks/067-Samuel L. Jackson.png', 'celebrity_ducks/068-Steven Spielberg.png', 'celebrity_ducks/069-James Cameron.png', 'celebrity_ducks/070-Barack Obama.png', 'celebrity_ducks/071-Michelle Obama.png', 'celebrity_ducks/072-Hillary Clinton.png', 'celebrity_ducks/073-Narendra Modi.png', 'celebrity_ducks/074-Xi Jinping.png', 'celebrity_ducks/075-Angela Merkel.png', 'celebrity_ducks/076-Emmanuel Macron.png', 'celebrity_ducks/077-Justin Trudeau.png', 'celebrity_ducks/078-Volodymyr Zelenskyy.png', 'celebrity_ducks/079-Malala Yousafzai.png', 'celebrity_ducks/080-Dalai Lama.png', 'celebrity_ducks/081-Dolly Parton.png', 'celebrity_ducks/082-Cher.png', 'celebrity_ducks/083-Ozzy Osbourne.png', 'celebrity_ducks/084-Slash.png', 'celebrity_ducks/085-Brian May.png', 'celebrity_ducks/086-Lewis Capaldi.png', 'celebrity_ducks/087-Stormzy.png', 'celebrity_ducks/088-Benedict Cumberbatch.png', 'celebrity_ducks/089-Tom Hiddleston.png', 'celebrity_ducks/090-Idris Elba.png', 'celebrity_ducks/091-Daniel Craig.png', 'celebrity_ducks/092-Judi Dench.png', 'celebrity_ducks/093-Helen Mirren.png', 'celebrity_ducks/094-Maggie Smith.png', 'celebrity_ducks/095-Ian McKellen.png', 'celebrity_ducks/096-Patrick Stewart.png', 'celebrity_ducks/097-Emma Watson.png', 'celebrity_ducks/098-Margot Robbie.png', 'celebrity_ducks/099-Zendaya.png', 'celebrity_ducks/100-MrBeast.png'
        ],
        celebrity_santas: [
            'celebrity_santas/001-will-smith.png', 'celebrity_santas/002-dwayne-johnson.png', 'celebrity_santas/003-robert-downey-jr.png', 'celebrity_santas/004-scarlett-johansson.png', 'celebrity_santas/005-chris-hemsworth.png', 'celebrity_santas/006-leonardo-dicaprio.png', 'celebrity_santas/007-jennifer-lawrence.png', 'celebrity_santas/008-tom-cruise.png', 'celebrity_santas/009-angelina-jolie.png', 'celebrity_santas/010-brad-pitt.png', 'celebrity_santas/011-johnny-depp.png', 'celebrity_santas/012-meryl-streep.png', 'celebrity_santas/013-tom-hanks.png', 'celebrity_santas/014-julia-roberts.png', 'celebrity_santas/015-george-clooney.png', 'celebrity_santas/016-morgan-freeman.png', 'celebrity_santas/017-denzel-washington.png', 'celebrity_santas/018-nicole-kidman.png', 'celebrity_santas/019-hugh-jackman.png', 'celebrity_santas/020-keanu-reeves.png', 'celebrity_santas/021-samuel-l-jackson.png', 'celebrity_santas/022-emma-stone.png', 'celebrity_santas/023-ryan-reynolds.png', 'celebrity_santas/024-anne-hathaway.png', 'celebrity_santas/025-ben-affleck.png', 'celebrity_santas/026-matt-damon.png', 'celebrity_santas/027-kate-winslet.png', 'celebrity_santas/028-will-ferrell.png', 'celebrity_santas/029-jim-carrey.png', 'celebrity_santas/030-marilyn-monroe.png', 'celebrity_santas/031-bruce-lee.png', 'celebrity_santas/032-james-dean.png', 'celebrity_santas/033-elvis-presley.png', 'celebrity_santas/034-audrey-hepburn.png', 'celebrity_santas/035-elizabeth-taylor.png', 'celebrity_santas/036-marlon-brando.png', 'celebrity_santas/037-clint-eastwood.png', 'celebrity_santas/038-harrison-ford.png', 'celebrity_santas/039-arnold-schwarzenegger.png', 'celebrity_santas/040-sylvester-stallone.png', 'celebrity_santas/041-beyonce.png', 'celebrity_santas/042-taylor-swift.png', 'celebrity_santas/043-rihanna.png', 'celebrity_santas/044-lady-gaga.png', 'celebrity_santas/045-justin-bieber.png', 'celebrity_santas/046-adele.png', 'celebrity_santas/047-ed-sheeran.png', 'celebrity_santas/048-drake.png', 'celebrity_santas/049-kanye-west.png', 'celebrity_santas/050-madonna.png', 'celebrity_santas/051-michael-jackson.png', 'celebrity_santas/052-freddie-mercury.png', 'celebrity_santas/053-david-bowie.png', 'celebrity_santas/054-prince.png', 'celebrity_santas/055-whitney-houston.png', 'celebrity_santas/056-amy-winehouse.png', 'celebrity_santas/057-bob-marley.png', 'celebrity_santas/058-john-lenon.png', 'celebrity_santas/059-paul-mccartney.png', 'celebrity_santas/060-elton-john.png', 'celebrity_santas/061-cristiano-ronaldo.png', 'celebrity_santas/062-lionel-messi.png', 'celebrity_santas/063-serena-williams.png', 'celebrity_santas/064-roger-federer.png', 'celebrity_santas/065-lebron-james.png', 'celebrity_santas/066-tiger-woods.png', 'celebrity_santas/067-usain-bolt.png', 'celebrity_santas/068-michael-jordan.png', 'celebrity_santas/069-lewis-hamilton.png', 'celebrity_santas/070-tom-brady.png', 'celebrity_santas/071-muhammad-ali.png', 'celebrity_santas/072-pele.png', 'celebrity_santas/073-david-beckham.png', 'celebrity_santas/074-conor-mcgregor.png', 'celebrity_santas/075-simone-biles.png', 'celebrity_santas/076-barack-obama.png', 'celebrity_santas/077-donald-trump.png', 'celebrity_santas/078-vladimir-putin.png', 'celebrity_santas/079-queen-elizabeth-ii.png', 'celebrity_santas/080-pope-francis.png', 'celebrity_santas/081-dalai-lama.png', 'celebrity_santas/082-nelson-mandela.png', 'celebrity_santas/083-elon-musk.png', 'celebrity_santas/084-bill-gates.png', 'celebrity_santas/085-jeff-bezos.png', 'celebrity_santas/086-mark-zuckerberg.png', 'celebrity_santas/087-oprah-winfrey.png', 'celebrity_santas/088-ellen-degeneres.png', 'celebrity_santas/089-steve-jobs.png', 'celebrity_santas/090-albert-einstein.png', 'celebrity_santas/091-stephen-hawking.png', 'celebrity_santas/092-marie-curie.png', 'celebrity_santas/093-isaac-newton.png', 'celebrity_santas/094-charles-darwin.png', 'celebrity_santas/095-pablo-picasso.png', 'celebrity_santas/096-vincent-van-gogh.png', 'celebrity_santas/097-leonardo-da-vinci.png', 'celebrity_santas/098-william-shakespeare.png', 'celebrity_santas/099-j-k-rowling.png', 'celebrity_santas/100-mr-beast.png'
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
        if (!participantList) return;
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
    window.updateParticipantList = updateParticipantList;

    function updateProfileSelects() {
        if (!profileSelect || !modalProfileSelect) return;
        const options = '<option value="">-- Select Profile --</option>';
        const profileNames = Object.keys(profiles);
        profileSelect.innerHTML = options + profileNames.map(name => `<option value="${name}">${name}</option>`).join('');
        modalProfileSelect.innerHTML = '<option value="">-- Create New Profile --</option>' + profileNames.map(name => `<option value="${name}">${name}</option>`).join('');
    }
    window.updateProfileSelects = updateProfileSelects;

    // Remove old helper definitions as they are now global

    // Profile Management Handlers
    if (createProfileBtn) {
        createProfileBtn.addEventListener('click', () => {
            console.log("Create profile clicked");
            if (modalProfileSelect) modalProfileSelect.value = '';
            if (modalProfileName) modalProfileName.value = '';
            if (modalParticipantArea) modalParticipantArea.value = '';
            if (modalDeleteProfileBtn) modalDeleteProfileBtn.style.display = 'none';
            window.showModal(true);
        });
    }

    if (modifyProfileBtn) {
        modifyProfileBtn.addEventListener('click', window.modifyProfile);
    }

    if (deleteProfileBtn) {
        deleteProfileBtn.addEventListener('click', window.deleteProfile);
    }

    if (modalProfileSelect) {
        modalProfileSelect.addEventListener('change', () => {
            const selected = modalProfileSelect.value;
            if (selected && profiles[selected]) {
                if (modalProfileName) modalProfileName.value = selected;
                if (modalParticipantArea) modalParticipantArea.value = profiles[selected].join('\n');
                if (modalDeleteProfileBtn) modalDeleteProfileBtn.style.display = 'inline-block';
            } else {
                if (modalProfileName) modalProfileName.value = '';
                if (modalParticipantArea) modalParticipantArea.value = '';
                if (modalDeleteProfileBtn) modalDeleteProfileBtn.style.display = 'none';
            }
        });
    }

    if (modalSaveProfileBtn) {
        modalSaveProfileBtn.addEventListener('click', window.saveProfile);
    }

    if (modalDeleteProfileBtn) {
        modalDeleteProfileBtn.addEventListener('click', window.deleteModalProfile);
    }

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => window.showModal(false));
    }

    if (profileSelect) {
        profileSelect.addEventListener('change', () => {
            const selected = profileSelect.value;
            if (selected && profiles[selected]) {
                participants = [...profiles[selected]];
                updateParticipantList();
            }
        });
    }

    // Race logic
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
            
            avatar.dataset.avatarContent = avatarContent; 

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

            avatars.forEach(avatar => {
                if (avatar.dataset.finished === 'true') return;
                
                allFinished = false;
                let progress = parseFloat(avatar.dataset.progress);
                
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
                avatar.style.left = `calc(${progress}% - 24px)`;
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

    if (startRaceBtn) startRaceBtn.addEventListener('click', startRace);
    if (stopRaceBtn) stopRaceBtn.addEventListener('click', stopRace);
    if (resetRaceBtn) {
        resetRaceBtn.addEventListener('click', () => {
            leaderboardSection.classList.add('hidden');
            setupSection.classList.remove('hidden');
        });
    }

    updateParticipantList();
    updateProfileSelects();
    console.log("Script initialization complete.");
});