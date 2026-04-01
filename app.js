(function () {
  const iconMap = {
    play: "icons.svg#play",
    pause: "icons.svg#pause",
    volume: "icons.svg#volume",
    mute: "icons.svg#mute"
  };

  let isPlaying = true;
  let isMuted = false;
  let currentSeconds = 201;
  const durationSeconds = 588;
  let timerId = null;

  function setIcon($target, href) {
    $target.find("use").attr("href", href);
  }

  function formatTime(totalSeconds) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return minutes + ":" + seconds;
  }

  function formatCompact(value) {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + "M";
    }
    if (value >= 1000) {
      return Math.round(value / 1000) + "K";
    }
    return String(value);
  }

  function parseCompact(value) {
    const text = String(value).trim().toUpperCase();
    if (text.endsWith("M")) {
      return Math.round(parseFloat(text) * 1000000);
    }
    if (text.endsWith("K")) {
      return Math.round(parseFloat(text) * 1000);
    }
    return parseInt(text, 10) || 0;
  }

  function renderTimeline() {
    const percent = (currentSeconds / durationSeconds) * 100;
    $("#timelineFill").css("width", Math.min(percent, 100) + "%");
    $("#currentTime").text(formatTime(currentSeconds));
  }

  function tick() {
    if (!isPlaying) {
      return;
    }

    currentSeconds += 1;
    if (currentSeconds > durationSeconds) {
      currentSeconds = 0;
    }
    renderTimeline();
  }

  function startTimer() {
    if (timerId) {
      clearInterval(timerId);
    }
    timerId = setInterval(tick, 1000);
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    const next = isPlaying ? iconMap.pause : iconMap.play;
    setIcon($("#playToggle"), next);
    setIcon($("#miniPlayToggle"), next);
    $("#playToggle").addClass("pulse");
    setTimeout(function () {
      $("#playToggle").removeClass("pulse");
    }, 420);
  }

  function toggleMute() {
    isMuted = !isMuted;
    setIcon($("#muteToggle"), isMuted ? iconMap.mute : iconMap.volume);
  }

  function shuffleRelated() {
    const $list = $("#relatedList");
    const items = $list.children(".related-card").get().sort(function () {
      return Math.random() - 0.5;
    });
    $list.append(items);
  }

  function addComment(text) {
    const safeText = $("<div>").text(text).html();
    const item = [
      '<article class="comment-item">',
      '<div class="comment-avatar">Y</div>',
      '<div class="comment-body">',
      '<h3>@you</h3>',
      '<p>' + safeText + "</p>",
      "<span>Just now</span>",
      "</div>",
      "</article>"
    ].join("");

    $("#commentList").prepend(item);
    const nextCount = parseInt($("#commentCounter").text(), 10) + 1;
    $("#commentCounter").text(String(nextCount));
  }

  $(function () {
    renderTimeline();
    startTimer();

    $("#playToggle, #miniPlayToggle").on("click", togglePlay);
    $("#muteToggle").on("click", toggleMute);

    $("#theaterToggle").on("click", function () {
      $("body").toggleClass("theater-mode");
    });

    $("#shuffleRelated").on("click", shuffleRelated);

    $("#likeButton").on("click", function () {
      const current = parseCompact($("#likeCount").text());
      $("#likeCount").text(formatCompact(current + 1));
      $(this).toggleClass("active").addClass("pulse");
      setTimeout(() => $(this).removeClass("pulse"), 420);
    });

    $("#shareButton").on("click", function () {
      const current = parseCompact($("#shareCount").text());
      $("#shareCount").text(formatCompact(current + 1));
      $(this).addClass("pulse");
      setTimeout(() => $(this).removeClass("pulse"), 420);
    });

    $("#sortComments").on("click", function () {
      const next = $(this).text() === "Top comments" ? "Newest first" : "Top comments";
      $(this).text(next);
      const items = $("#commentList .comment-item").get().reverse();
      $("#commentList").empty().append(items);
    });

    $("#cancelComment").on("click", function () {
      $("#commentInput").val("");
    });

    $("#commentForm").on("submit", function (event) {
      event.preventDefault();
      const value = $("#commentInput").val().trim();
      if (!value) {
        return;
      }
      addComment(value);
      $("#commentInput").val("");
    });
  });
})();
