let icon = $('#js_icon')
let topmenu = $('#js_topmenu')

jQuery(document).ready(function ($) {
    $('<style>' +
        '.scrollTop{ display:none; z-index:9999; position:fixed;' +
        'bottom:20px; left:85%; width:88px; height:125px;' +
        'background:url(images/up.png) 0 0 no-repeat; }' +
        '.scrollTop:hover{ }' +
        '</style>').appendTo('body');
    var
        speed = 550,
        $scrollTop = $('<a href="#" class="scrollTop">').appendTo('body');
    $scrollTop.click(function (e) {
        e.preventDefault();
        $('html:not(:animated),body:not(:animated)').animate({
            scrollTop: 0
        }, speed);
    });

    //появление
    function show_scrollTop() {
        ($(window).scrollTop() > 330) ? $scrollTop.fadeIn(700): $scrollTop.fadeOut(700);
    }
    $(window).scroll(function () {
        show_scrollTop();
    });
    show_scrollTop();
});

let links = $('.js_menu_link');

for (let i = 0; i < links.length; i++) {
    let link = links[i];
    let scrollTarget = $(link).attr('href');
    $(link).click(function () {
        $(window).scrollTo($(scrollTarget), 1000);
        icon.toggleClass("ac");
        topmenu.toggleClass("hiddenMenu");
        icon.toggleClass("icon_fixed");
    });
}

$(function () {
    //2. Получить элемент, к которому необходимо добавить маску
    $("#phoneField").mask("+7 (999) 999-99-99");
});

$(function () {
    //2. Получить элемент, к которому необходимо добавить маску
    $("#phonePopupField").mask("+7 (999) 999-99-99");
});

$("#subscribeForm").submit(function (event) {
    event.preventDefault();
    if ($("#nameField").val() == '' || $("#phoneField").val() == '') {
        $('#nameField').addClass('error');
        $('#phoneField').addClass('error');
        $('#errorMessage').removeClass('hidden');
    } else {
        $('#nameField').removeClass('error');
        $('#phoneField').removeClass('error');
    }
});

$("#nameField").focus(function () {
    $('#errorMessage').addClass('hidden');
});

$("#phoneField").focus(function () {
    $('#errorMessage').addClass('hidden');
});

// установим обработчик события change, элементу с идентификатором foo
$('#nameField').change(function () {
    if ($("#nameField").val() != '') {
        $('#nameField').removeClass('error');
    }
});

$('#phoneField').change(function () {
    if ($("#phoneField").val() != '') {
        $('#phoneField').removeClass('error');
    }
});

$('#nameField').change();
$('#phoneField').change();

/*Modal window*/
$('#wantonlinelink').on('click', function () {
    $('#popupWindow').addClass('visible');
    $('#overlay').addClass('visible');
});

$('#closeButton').on('click', function () {
    $('#popupWindow').removeClass('visible');
    $('#overlay').removeClass('visible');
});

$('#popupWindow').on('click', function () {
    $('#popupWindow').removeClass('visible');
    $('#overlay').removeClass('visible');
});

$("#formPopup").submit(function (event) {
    event.preventDefault();
    if ($("#namePopupField").val() == '' || $("#phonePopupField").val() == '') {
        $('#namePopupField').addClass('error');
        $('#phonePopupField').addClass('error');
        $('#errorPopupMessage').removeClass('hidden');
    } else {
        $('#namePopupField').removeClass('error');
        $('#phonePopupField').removeClass('error');
    }
});

$("#namePopupField").focus(function () {
    $('#errorPopupMessage').addClass('hidden');
});

$("#phonePopupField").focus(function () {
    $('#errorPopupMessage').addClass('hidden');
});

// установим обработчик события change, элементу с идентификатором foo
$('#namePopupField').change(function () {
    if ($("#namePopupField").val() != '') {
        $('#namePopupField').removeClass('error');
    }
});

$('#phonePopupField').change(function () {
    if ($("#phonePopupField").val() != '') {
        $('#phonePopupField').removeClass('error');
    }
});

$('#namePopupField').change();
$('#phonePopupField').change();


/*Hamburger menu*/
$(icon).on('click', function () {
    icon.toggleClass("ac");
    topmenu.toggleClass("hiddenMenu");
    icon.toggleClass("icon_fixed");
})

/*animation lesson*/

$(function () {

    var target_block = $(".countcourses"); // Ищем блок 
    var blockStatus = true;

    $(window).scroll(function () {

        var scrollEvent = ($(window).scrollTop() > (target_block.position().top - $(window).height()));

        if (scrollEvent && blockStatus) {

            blockStatus = false; // Запрещаем повторное выполнение функции до следующей перезагрузки страницы.

            $({
                numberValue: 0
            }).animate({
                numberValue: 23
            }, {

                duration: 1000, // Продолжительность анимации, где 500 - 0.5 одной секунды, то есть 500 миллисекунд 
                easing: "linear",

                step: function (val) {

                    $(".countcourses").html(Math.ceil(val)); // Блок, где необходимо сделать анимацию

                }

            });

        }

    });

});

$(function () {

    var target_block = $(".countlessons"); // Ищем блок 
    var blockStatus = true;

    $(window).scroll(function () {

        var scrollEvent = ($(window).scrollTop() > (target_block.position().top - $(window).height()));

        if (scrollEvent && blockStatus) {

            blockStatus = false; // Запрещаем повторное выполнение функции до следующей перезагрузки страницы.

            $({
                numberValue: 0
            }).animate({
                numberValue: 100
            }, {

                duration: 1000, // Продолжительность анимации, где 500 - 0.5 одной секунды, то есть 500 миллисекунд 
                easing: "linear",

                step: function (val) {

                    $(".countlessons").html(Math.ceil(val)); // Блок, где необходимо сделать анимацию

                }

            });

        }

    });

});

$(function () {

    var target_block = $(".countchildrens"); // Ищем блок 
    var blockStatus = true;

    $(window).scroll(function () {

        var scrollEvent = ($(window).scrollTop() > (target_block.position().top - $(window).height()));

        if (scrollEvent && blockStatus) {

            blockStatus = false; // Запрещаем повторное выполнение функции до следующей перезагрузки страницы.

            $({
                numberValue: 0
            }).animate({
                numberValue: 1365
            }, {

                duration: 1000, // Продолжительность анимации, где 500 - 0.5 одной секунды, то есть 500 миллисекунд 
                easing: "linear",

                step: function (val) {

                    $(".countchildrens").html(Math.ceil(val)); // Блок, где необходимо сделать анимацию

                }

            });

        }

    });

});


$(function () {

    var target_block = $(".countteachers"); // Ищем блок 
    var blockStatus = true;

    $(window).scroll(function () {

        var scrollEvent = ($(window).scrollTop() > (target_block.position().top - $(window).height()));

        if (scrollEvent && blockStatus) {

            blockStatus = false; // Запрещаем повторное выполнение функции до следующей перезагрузки страницы.

            $({
                numberValue: 0
            }).animate({
                numberValue: 17
            }, {

                duration: 1000, // Продолжительность анимации, где 500 - 0.5 одной секунды, то есть 500 миллисекунд 
                easing: "linear",

                step: function (val) {

                    $(".countteachers").html(Math.ceil(val)); // Блок, где необходимо сделать анимацию

                }

            });

        }

    });

});



