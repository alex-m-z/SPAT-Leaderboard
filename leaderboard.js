var leaderboard_iso = null;
var local_storage_available = false;
var data            = [];
var swap_mode_active = false;
var swap_selected = [];
var emojis          = "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🙈 🙉 🙊 🐒 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🦟 🦗 🕷 🕸 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐕‍🦺 🐈 🐓 🦃 🦚 🦜 🦢 🦩 🐇 🦝 🦨 🦡 🦦 🦥 🐁 🐀 🦔".split(" ");

// Data updated to support 8 sub-scores per entry
var test_data = `🐒,Green Monkey,2,3,2,1,2,2,1,1
🦎,Orange Iguana,2,2,1,2,1,2,2,1
🦜,Purple Parrot,2,1,2,2,1,1,2,1
🐟,Blue Barracuda,1,2,1,1,2,1,1,1
🐆,Red Jaguar,1,1,2,1,1,1,1,1
🐍,Silver Snake,1,1,1,1,1,1,1,1`;

// Structure setup to render detail breakdown seamlessly under the line of the person
var template = `
<li class="person">
    <p class="icon">{{icon}}</p>
    <p class="nickname">{{nickname}}</p>
    <p class="score">{{score}}</p>
    <ul class="score-details">
        <li>A1: <span>{{s1}}</span></li>
        <li>A2: <span>{{s2}}</span></li>
        <li>A3: <span>{{s3}}</span></li>
        <li>A4: <span>{{s4}}</span></li>
        <li>B1: <span>{{s5}}</span></li>
        <li>B2: <span>{{s6}}</span></li>
        <li>B3: <span>{{s7}}</span></li>
        <li>B4: <span>{{s8}}</span></li>
    </ul>
</li>
`;

$( document ).ready(function() {

    // check if local storage is available
    // updates `local_storage_available` variable
    // test_local_storage(); // can't use local storage at codepen, chrome fails

    // some button handlers...
    initialize_basic_btn_listeners();

    // intialize isotope plugin
    leaderboard_iso = $('.leaderboard').isotope({
        // options
        itemSelector: '.person',
        layoutMode: 'vertical',
        getSortData: {
            nickname: '.nickname',
            score: '.score parseInt'
        }
    });
    
    // 1st step:
    // check for data in "URLSearchParams"
    url = new URL((window.location.href));
    query_string = url.searchParams.get("q");
    if (query_string != null) {
        decoded_str = decodeURIComponent(window.atob(query_string));
        data = JSON.parse(decoded_str);

        // save data to local storage
        // refresh without data in the url
        if (local_storage_available) {
            // localStorage.setItem('leaderboard_data', JSON.stringify(data));
            window.location.href = [location.protocol, '//', location.host, location.pathname].join('');
        }
        return;
    }

    // 2nd step:
    // check for data in the local storage
    if (local_storage_available) {
        data = JSON.parse(localStorage.getItem('leaderboard_data'));
        
        // add data to the UI
        if (data != null) {
            build_leaderboard();
        } else {
            data = [];
        }
    }
  
  // codepen example
  $("#tarea").val(test_data);
  $('.edit-popup .ok').trigger('click');
  $("body").toggleClass("show-edit");
  
  $('.person .score').last().parent().toggleClass("open");
  if (leaderboard_iso) { leaderboard_iso.isotope('layout'); }
});

function sort_leaderboard(){
    leaderboard_iso.isotope( 'updateSortData');
    leaderboard_iso.isotope({ sortBy: ["score", "nickname"], sortAscending: {
        score: false,
        nickname: true,
    }
  });
}

function enter_swap_mode(){
    swap_mode_active = true;
    swap_selected = [];
    $('.swap').addClass('active');
    $('.leaderboard .person').removeClass('selected');
    $('body').addClass('swap-mode');
}

function exit_swap_mode(){
    swap_mode_active = false;
    swap_selected = [];
    $('.swap').removeClass('active');
    $('.leaderboard .person').removeClass('selected');
    $('body').removeClass('swap-mode');
}

function perform_swap(){
    if (swap_selected.length !== 2) return;
    var $selected = $('.leaderboard .person.selected');
    if ($selected.length !== 2) return;
    var $a = $selected.eq(0);
    var $b = $selected.eq(1);

    // Find names to perform data swap
    var iconA = $a.find('.icon').text();
    var nameA = $a.find('.nickname').text();
    var iconB = $b.find('.icon').text();
    var nameB = $b.find('.nickname').text();

    var indexA = data.findIndex(function(p) { return p.icon === iconA && p.nickname === nameA; });
    var indexB = data.findIndex(function(p) { return p.icon === iconB && p.nickname === nameB; });

    if (indexA !== -1 && indexB !== -1) {
        // Swap total score
        var tempScore = data[indexA].score;
        data[indexA].score = data[indexB].score;
        data[indexB].score = tempScore;

        // Swap sub-scores array
        var tempScores = data[indexA].scores;
        data[indexA].scores = data[indexB].scores;
        data[indexB].scores = tempScores;
    }

    // localStorage.setItem('leaderboard_data', JSON.stringify(data));
    build_leaderboard();
}

function initialize_basic_btn_listeners() {
    
    // 1. Clear inputs when opening the form
    $('.add-person').on('click',function(){
        scroll_to_top_smooth();
        $("body").toggleClass("show-add-person");
        $('#rand-icon').val(emojis[getRandomInt(0,emojis.length)]);
        $('#nickname').val("");
        $('.sub-score-input').val(""); // clear all 8 inputs
    });

    $('.add-person-popup .cancel').on('click',function(){
        $("body").toggleClass("show-add-person");
    });

    // 2. Read all 8 input values and calculate the total automatically
    $('.add-person-popup .ok').on('click',function(){
        var subScores = [];
        var total = 0;
        
        $('.sub-score-input').each(function() {
            var val = parseInt($(this).val()) || 0;
            subScores.push(val);
            total += val;
        });

        var new_person = {
            icon:     $('#rand-icon').val(),
            nickname: $('#nickname').val(),
            scores:   subScores,
            score:    total
        };
        data.push(new_person);
        build_leaderboard();
        $("body").toggleClass("show-add-person");
    });

    // editing
    $('.edit').on('click',function(){
        scroll_to_top_smooth();
        $("body").toggleClass("show-edit");
        // load data to textarea
        data_str = "";
        data = data.sort( compare ).reverse();
        data.forEach(function(person) {
            var scoresStr = person.scores ? person.scores.join(",") : new Array(8).fill(0).join(",");
            data_str = data_str + (person.icon + "," + person.nickname + "," + scoresStr + "\n");
        });
        $("#tarea").val(data_str);
    });

    $('.edit-popup .cancel').on('click',function(){
        $("body").toggleClass("show-edit");
    });

    $('.edit-popup .ok').on('click',function(){
        read_data_from_text( $('#tarea').val().trim() );
        build_leaderboard();
        $("body").toggleClass("show-edit");
    });

    // swap mode
    $('.swap').on('click', function(){
        if (!swap_mode_active) {
            enter_swap_mode();
            return;
        }
        if (swap_selected.length === 2) {
            perform_swap();
            exit_swap_mode();
        } else {
            exit_swap_mode();
        }
    });

    // link sharing
    $('.link').on('click',function(){
        scroll_to_top_smooth();
        $("body").toggleClass("show-link");
        $("#tarea-link").val(generate_share_link());
        $('#tarea-link').select();
        var shareText = $('#tarea-link').val();
        var $closeBtn = $('.link-popup .close');
        var originalText = $closeBtn.text();
        function showCopiedFeedback(success){
            $closeBtn.text(success ? 'COPIED ✓ — CLOSE' : 'COPY FAILED — CLOSE');
            setTimeout(function(){ $closeBtn.text(originalText); }, 1500);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareText).then(function(){
                showCopiedFeedback(true);
            }).catch(function(){
                try {
                    var successful = document.execCommand('copy');
                    showCopiedFeedback(!!successful);
                } catch (err) {
                    showCopiedFeedback(false);
                }
            });
        } else {
            try {
                var successful = document.execCommand('copy');
                showCopiedFeedback(!!successful);
            } catch (err) {
                showCopiedFeedback(false);
            }
        }
    });

    $('.link-popup .close').on('click',function(){
        $("body").toggleClass("show-link");
    });

    // view style
    $('.view-style').on('click',function() {
        scroll_to_top_smooth();
        $(".view-style").toggleClass("list");
        
        if ( $(".lb-box").hasClass("list") ) {
            $(".lb-box").toggleClass("list");
            leaderboard_iso.isotope('destroy');
            leaderboard_iso = $('.leaderboard').isotope({
                itemSelector: '.person',
                layoutMode: 'vertical',
                getSortData: {
                    nickname: '.nickname',
                    score: '.score parseInt'
                }
            });
            sort_leaderboard();
        }
        else {
            $(".lb-box").toggleClass("list").height(window.innerHeight - $('.lb-header').outerHeight() -90);
            leaderboard_iso.isotope('destroy');
            leaderboard_iso = $('.leaderboard').isotope({
                itemSelector: '.person',
                layoutMode: 'fitColumns',
                getSortData: {
                    nickname: '.nickname',
                    score: '.score parseInt'
                }
            });
            sort_leaderboard();
        }
    });
}

// close popups on Escape key
$(document).on('keydown', function(e){
    if (e.key === 'Escape' || e.keyCode === 27) {
        if (swap_mode_active) {
            e.preventDefault();
            exit_swap_mode();
            return;
        }
        if ($('body').hasClass('show-add-person') || $('body').hasClass('show-edit') || $('body').hasClass('show-link')) {
            e.preventDefault();
            $('body').removeClass('show-add-person show-edit show-link');
        }
    }
});

// confirm popups on Enter key
$(document).on('keydown', function(e){
    if (e.key === 'Enter' || e.keyCode === 13) {
        if (swap_mode_active && swap_selected.length === 2) {
            e.preventDefault();
            perform_swap();
            exit_swap_mode();
            return;
        }
        if ($('body').hasClass('show-add-person')) {
            e.preventDefault();
            $('.add-person-popup .ok').click();
            return;
        }
        if ($('body').hasClass('show-edit') && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            $('.edit-popup .ok').click();
            return;
        }
    }
});

function initialize_person_btn_listeners() {
    // Selection in swap mode
    $('.leaderboard').off('click.swap').on('click.swap', '.person', function(e){
        if (!swap_mode_active) return;
        var $person = $(this);
        var key = $person.find('.icon').text() + '|' + $person.find('.nickname').text();
        var idx = swap_selected.indexOf(key);
        if (idx >= 0) {
            swap_selected.splice(idx,1);
            $person.removeClass('selected');
            return;
        }
        if (swap_selected.length >= 2) return;
        swap_selected.push(key);
        $person.addClass('selected');
    });

    // Click handler to open/close score details under the line of the clicked final score
    $('.person .score').off('click').on('click', function(e){
        if (swap_mode_active) return; 
        e.stopPropagation();

        // Toggle the 'open' class on the person row container
        $(this).closest('.person').toggleClass("open");
        
        // CRITICAL: Force Isotope to shift all items underneath down dynamically
        if (leaderboard_iso) {
            leaderboard_iso.isotope('layout');
        }
    });
}

function build_leaderboard() {
    $('.leaderboard').empty();
    if (data.length == 0) return;

    // append all person-list-items
    data.forEach(function(person) {
        // Normalize older records or direct imports that lack a scores grid setup
        if (!person.scores) {
            var total = parseInt(person.score) || 0;
            person.scores = new Array(8).fill(0);
            var base = Math.floor(total / 8);
            var remainder = total % 8;
            for (var i = 0; i < 8; i++) {
                person.scores[i] = base + (i < remainder ? 1 : 0);
            }
        }

        var itemHtml = template.replace(/{{icon}}/gm, person.icon)
                               .replace(/{{nickname}}/gm, person.nickname)
                               .replace(/{{score}}/gm, person.score);
        
        // Map individual sub-scores into place
        for (var i = 0; i < 8; i++) {
            var val = person.scores[i] !== undefined ? person.scores[i] : 0;
            itemHtml = itemHtml.replace(new RegExp('{{s' + (i + 1) + '}}', 'gm'), val);
        }

        $('.leaderboard').append(itemHtml);
    });

    leaderboard_iso.isotope('reloadItems');
    // localStorage.setItem('leaderboard_data', JSON.stringify(data));

    initialize_person_btn_listeners();
    sort_leaderboard();
}

function read_data_from_text(data_str) {
    data = [];
    if (data_str == "") {return;}
    var lines = data_str.split('\n');
    lines.forEach(function(line) {
        var tokens = line.split(',');
        if (tokens.length >= 10) {
            // standard explicit parsing logic for 8 values
            var subScores = tokens.slice(2, 10).map(Number);
            var totalScore = subScores.reduce(function(a, b) { return a + b; }, 0);
            data.push({
                icon:     tokens[0],
                nickname: tokens[1],
                scores:   subScores,
                score:    totalScore
            });
        } else if (tokens.length === 3) {
            // legacy or single total score conversion fallback logic
            var total = parseInt(tokens[2]) || 0;
            var subScores = new Array(8).fill(0);
            var base = Math.floor(total / 8);
            var remainder = total % 8;
            for (var i = 0; i < 8; i++) {
                subScores[i] = base + (i < remainder ? 1 : 0);
            }
            data.push({
                icon:     tokens[0],
                nickname: tokens[1],
                scores:   subScores,
                score:    total
            });
        }
    });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getRandomArbitrary(min, max) {
    return Math.random() * (max - min) + min;
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generate_share_link() {
    base64_str = btoa(encodeURIComponent(JSON.stringify(data)));
    share_url = new URL( [location.protocol, '//', location.host, location.pathname].join('') );
    share_url.searchParams.append("q",base64_str)
    return share_url.href;
}

function scroll_to_top_smooth() {
    window.scrollTo({
        top: 0
    });
}

function test_local_storage(){
    var test = 'test';
    try {
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        local_storage_available = true;
    } catch(e) {
        local_storage_available = false;
    }
}

function compare(personA, personB) {
  scoreA = parseInt(personA.score);
  scoreB = parseInt(personB.score);
  if (scoreA < scoreB) {
    return -1;
  }
  if (scoreA > scoreB) {
    return 1;
  }
  if (personA.nickname < personB.nickname) {
    return -1;
  }
  if (personA.nickname > personB.nickname) {
    return 1;
  }
  return 0;
}