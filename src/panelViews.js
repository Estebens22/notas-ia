'use strict';

// Vistas HTML del panel «Reuniones digiworld».
// Sistema de marca digiworld («Tú + IA»): grafito #34333A, crema #FFF8F2, mandarina #FF7A1F (las personas),
// violeta #8B73FF (la IA), Plus Jakarta Sans, logo «D» de dos tonos y Digi como mascota.
// Todo es HTML + CSS + JS mínimo en línea (sin build). Las rutas, la sesión y los endpoints viven en panel.js:
// estas funciones solo arman el HTML con los datos que reciben.

// ── recursos de marca (generados desde DIGIWORLD/brand; no editar a mano) ──
const D_W = 1031;
const D_H = 1031;
const D_PATHS = ["M16 1028C10 1028 4 1023 1 1016C0 1014 0 956 0 546C0 543 0 527 0 512C0 494 0 480 1 476C2 467 2 460 3 457C3 456 3 454 3 451C5 436 8 417 12 403C19 373 24 356 34 330C39 316 44 304 54 285C59 274 61 270 67 261C68 259 70 256 71 254C72 252 74 249 75 247C76 245 78 242 79 240C81 236 90 224 93 219C95 217 97 214 98 212C99 211 102 207 103 205C118 187 122 181 127 176C129 174 133 169 136 166C148 153 157 144 174 129C186 118 203 105 214 97C216 95 219 93 220 93C226 89 243 78 253 71C259 68 265 64 267 63C270 61 298 48 304 44C332 32 364 21 400 13C406 11 414 9 418 9C422 8 428 7 431 6C434 6 438 5 440 5C442 5 447 4 450 4C459 3 477 1 486 1C495 0 537 0 546 1C562 2 590 4 602 7C655 16 704 32 748 55C760 61 764 66 764 75C764 81 762 84 758 88C754 93 751 94 743 94C725 96 688 102 672 106C653 111 622 121 608 127C606 128 603 129 600 130C592 134 564 147 555 152C531 166 509 180 491 194C488 196 485 198 484 200C482 201 478 204 476 207C473 209 469 212 467 214C463 218 453 227 448 232C428 253 423 258 413 270C409 275 400 288 397 292C396 294 393 297 391 300C383 312 373 328 366 340C363 345 350 370 348 375C343 387 338 399 335 407C333 415 327 431 325 437C324 440 323 444 323 446C319 458 313 486 311 500C310 506 310 508 308 519C308 521 308 524 307 526C307 528 307 584 307 676C307 820 307 822 306 827C304 839 298 855 294 865C294 867 292 870 292 871C288 880 279 897 271 908C252 937 223 964 190 984C178 991 150 1004 141 1007C140 1007 138 1008 135 1009C117 1016 75 1025 48 1027C43 1028 36 1028 33 1028C27 1029 21 1029 16 1028Z", "M897 843C895 842 893 841 891 838C885 833 884 828 886 816C890 786 889 734 885 706C884 700 884 696 883 692C882 687 880 675 879 671C879 669 878 665 877 663C876 658 872 643 871 637C870 635 870 632 869 630C865 618 855 590 849 576C843 561 827 530 820 519C819 517 817 514 816 512C803 492 785 467 768 448C763 442 735 413 729 408C719 399 717 398 711 393C704 387 690 377 684 373C682 371 678 369 676 367C663 358 644 347 625 338C598 324 589 320 578 317C575 316 572 315 571 315C570 315 566 314 561 313C554 311 549 310 535 308C529 308 503 308 497 308C482 310 478 311 471 313C455 316 450 316 444 309C437 303 436 294 441 286C442 284 449 276 455 271C477 252 480 250 496 238C508 229 529 216 539 210C558 200 568 195 582 189C584 188 587 187 589 186C593 184 601 181 608 178C610 178 614 176 616 175C619 174 623 173 627 172C630 171 633 170 634 169C643 166 684 157 699 154C720 152 730 151 749 150C778 148 799 149 831 153C851 155 886 163 893 166C898 169 920 194 938 218C942 225 955 244 960 253C968 267 970 270 977 285C986 304 988 306 995 324C1001 341 1008 361 1012 374C1017 394 1018 397 1021 412C1023 422 1026 440 1027 452C1028 455 1028 457 1028 458C1028 459 1029 463 1029 466C1029 469 1030 474 1030 478C1031 488 1031 545 1030 555C1029 565 1028 580 1027 582C1027 583 1027 585 1026 587C1024 602 1018 634 1016 643C1015 644 1014 648 1013 651C1013 654 1011 658 1011 660C1010 662 1009 665 1009 667C1008 671 1003 684 1000 694C998 700 993 712 990 719C989 722 987 725 987 726C986 729 970 760 969 762C968 763 967 764 967 766C966 767 965 770 964 771C963 773 960 777 959 780C953 790 945 802 934 817C927 827 919 838 916 840C911 844 903 845 897 843Z", "M495 1030C490 1030 484 1026 481 1021C479 1017 476 1004 475 993C475 990 474 986 474 984C472 964 472 927 475 906C478 883 481 868 488 847C494 828 506 801 516 785C524 772 525 770 526 769C526 769 528 766 529 764C533 759 540 750 547 742C554 733 568 720 572 717C573 716 577 715 581 713C591 710 597 708 610 701C615 699 620 696 622 695C624 694 628 691 630 690C641 683 654 672 664 662C672 653 675 651 680 643C683 640 685 636 687 635C692 628 706 601 710 591C713 582 716 572 718 565C721 554 721 551 722 541C725 523 725 521 731 516C734 513 738 511 743 511C751 511 755 514 761 522C763 524 765 527 767 529C776 541 792 565 801 582C804 587 816 612 818 616C821 624 823 628 826 636C832 650 833 653 836 663C838 670 840 674 843 685C844 690 847 700 848 707C849 710 850 714 850 716C851 721 854 739 855 744C855 746 856 750 856 752C856 755 857 759 858 771C860 796 860 836 857 858C857 860 856 864 856 866C855 871 855 871 853 887C850 906 849 908 844 913C842 915 827 927 821 932C817 935 795 950 790 953C779 960 775 962 771 965C768 966 764 968 760 970C754 974 738 982 732 984C730 986 725 987 723 988C715 992 711 994 708 995C706 995 702 997 698 999C683 1004 655 1013 637 1017C609 1024 588 1027 562 1029C558 1030 552 1030 549 1030C543 1031 499 1031 495 1030Z"];
const ICONS = {"buscar": "<circle class=\"ti\" cx=\"10.5\" cy=\"10.5\" r=\"6.5\"></circle><path class=\"i\" d=\"M15.5 15.5l5 5\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M7.6 9.8a3 3 0 0 1 2.4-2.4\"></path></g>", "video": "<rect class=\"ti\" x=\"2.5\" y=\"4.5\" width=\"19\" height=\"15\" rx=\"3\"></rect><g class=\"ic-a\"><path class=\"af\" d=\"M10.3 8.8v6.4a.6.6 0 0 0 .9.5l5-3.2a.6.6 0 0 0 0-1l-5-3.2a.6.6 0 0 0-.9.5Z\"></path></g>", "informe": "<path class=\"ti\" d=\"M6 2.5h8l4.5 4.5V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5Z\"></path><path class=\"i\" d=\"M14 2.5V7h4.5M8 8h3\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M8.5 18v-3M12 18v-5.5M15.5 18v-4\"></path></g>", "listo": "<circle class=\"ti\" cx=\"12\" cy=\"12\" r=\"9\"></circle><g class=\"ic-a\"><path class=\"a\" pathLength=\"1\" d=\"M7.8 12.3l2.8 2.8 5.6-5.8\"></path></g>", "reloj": "<circle class=\"ti\" cx=\"12\" cy=\"12\" r=\"9\"></circle><path class=\"i\" d=\"M12 12V7.5\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M12 12l3.6 2.1\"></path></g>", "chispa-ia": "<path class=\"ti\" d=\"M10.5 3.5C11.41 9.59 11.41 9.59 17.5 10.5C11.41 11.41 11.41 11.41 10.5 17.5C9.59 11.41 9.59 11.41 3.5 10.5C9.59 9.59 9.59 9.59 10.5 3.5Z\"></path><g class=\"ic-a\"><path class=\"af\" d=\"M18.5 15.5C18.89 18.11 18.89 18.11 21.5 18.5C18.89 18.89 18.89 18.89 18.5 21.5C18.11 18.89 18.11 18.89 15.5 18.5C18.11 18.11 18.11 18.11 18.5 15.5Z\"></path></g>", "equipo": "<circle class=\"ti\" cx=\"5.5\" cy=\"9\" r=\"2.3\"></circle><circle class=\"ti\" cx=\"18.5\" cy=\"9\" r=\"2.3\"></circle><path class=\"i\" d=\"M1.5 19a4 4 0 0 1 5.6-3.7M22.5 19a4 4 0 0 0-5.6-3.7M6.5 20a5.5 5.5 0 0 1 11 0\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"12\" cy=\"8.5\" r=\"3.2\"></circle></g>", "persona": "<circle class=\"ti\" cx=\"12\" cy=\"8\" r=\"4\"></circle><path class=\"i\" d=\"M4.5 20.5a7.5 7.5 0 0 1 15 0\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"18.6\" cy=\"5.6\" r=\"2\"></circle></g>", "alerta": "<path class=\"ti\" d=\"M10.3 4.4a2 2 0 0 1 3.4 0l7.6 13.1a2 2 0 0 1-1.7 3H4.4a2 2 0 0 1-1.7-3Z\"></path><path class=\"i\" d=\"M12 9.5V14\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"12\" cy=\"17.2\" r=\"1.2\"></circle></g>", "flecha": "<circle class=\"t\" cx=\"12\" cy=\"12\" r=\"9\"></circle><path class=\"i\" d=\"M6.5 12h10\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M13 7.5l4.5 4.5-4.5 4.5\"></path></g>", "copiar": "<path class=\"i\" d=\"M15 5.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h.5\"></path><rect class=\"ti\" x=\"8.5\" y=\"8.5\" width=\"12.5\" height=\"12.5\" rx=\"2.5\"></rect><g class=\"ic-a\"><path class=\"a\" d=\"M14.75 12.2v5.6M11.95 15h5.6\"></path></g>", "descargar": "<rect class=\"t\" x=\"4\" y=\"15\" width=\"16\" height=\"5\" rx=\"2\"></rect><path class=\"i\" d=\"M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M12 3.5v10.5M7.5 9.5 12 14l4.5-4.5\"></path></g>", "correo": "<rect class=\"ti\" x=\"2.5\" y=\"6\" width=\"17\" height=\"13\" rx=\"2\"></rect><path class=\"i\" d=\"M3 7.5l8.5 6 8-6\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"19.6\" cy=\"6\" r=\"2.6\"></circle></g>", "seguridad": "<path class=\"ti\" d=\"M12 2.5 19.5 5.5v6c0 4.6-3.2 8.4-7.5 10-4.3-1.6-7.5-5.4-7.5-10v-6Z\"></path><g class=\"ic-a\"><path class=\"a\" pathLength=\"1\" d=\"M8.8 12.2l2.2 2.2 4.4-4.6\"></path></g>", "cerrar": "<circle class=\"t\" cx=\"12\" cy=\"12\" r=\"9\"></circle><g class=\"ic-a\"><path class=\"a\" d=\"M8 8l8 8M16 8l-8 8\"></path></g>", "tareas": "<rect class=\"ti\" x=\"3\" y=\"4\" width=\"5.5\" height=\"5.5\" rx=\"1.5\"></rect><rect class=\"ti\" x=\"3\" y=\"14\" width=\"5.5\" height=\"5.5\" rx=\"1.5\"></rect><path class=\"i\" d=\"M11.5 6.8h9M11.5 16.8h9\"></path><g class=\"ic-a\"><path class=\"a\" pathLength=\"1\" d=\"M4.3 6.9l1.3 1.3 2.4-2.6\"></path></g>", "voz": "<rect class=\"ti\" x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"></rect><path class=\"i\" d=\"M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"19.6\" cy=\"4.4\" r=\"1.8\"></circle></g>", "calendario": "<rect class=\"ti\" x=\"3\" y=\"4.5\" width=\"18\" height=\"16.5\" rx=\"2.5\"></rect><path class=\"i\" d=\"M3 9.5h18M8 2.5v4M16 2.5v4\"></path><g class=\"ic-a\"><rect class=\"af\" x=\"13\" y=\"13\" width=\"4\" height=\"4\" rx=\"1\"></rect></g>", "info": "<circle class=\"ti\" cx=\"12\" cy=\"12\" r=\"9\"></circle><path class=\"i\" d=\"M12 11v5.5\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"12\" cy=\"7.8\" r=\"1.3\"></circle></g>", "supervision": "<path class=\"ti\" d=\"M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"12\" cy=\"12\" r=\"3\"></circle></g>", "externo": "<rect class=\"t\" x=\"4\" y=\"6\" width=\"14\" height=\"14\" rx=\"2\"></rect><path class=\"i\" d=\"M18 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M14 3.5h6.5V10M20.5 3.5l-8 8\"></path></g>", "idea": "<path class=\"ti\" d=\"M9 17.5v-1.3c0-1.1-.5-2-1.3-2.8A5.5 5.5 0 1 1 16.3 13.4c-.8.8-1.3 1.7-1.3 2.8v1.3Z\"></path><path class=\"i\" d=\"M9.5 20.5h5\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M12 1.5V3M4.4 4.4l1 1M19.6 4.4l-1 1M2.5 10.5H4M21.5 10.5H20\"></path></g>", "filtrar": "<path class=\"i\" d=\"M3.5 6.5h17M6.5 12h11M9.5 17.5h5\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"16.5\" cy=\"6.5\" r=\"2.2\"></circle></g>", "nota-voz": "<rect class=\"ti\" x=\"2\" y=\"7\" width=\"20\" height=\"10\" rx=\"5\"></rect><path class=\"i\" d=\"M7 10.5v3M10 9v6M17 10.5v3\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M13.5 8.5v7\"></path></g>", "videollamada": "<rect class=\"ti\" x=\"2.5\" y=\"6.5\" width=\"13\" height=\"11\" rx=\"2.5\"></rect><path class=\"i\" d=\"M15.5 10.5 21 7.5v9l-5.5-3\"></path><g class=\"ic-a\"><circle class=\"af\" cx=\"6.6\" cy=\"10\" r=\"1.4\"></circle></g>", "menu": "<path class=\"i\" d=\"M4 6.5h16M4 17.5h16\"></path><g class=\"ic-a\"><path class=\"a\" d=\"M4 12h10\"></path></g>", "modo-oscuro": "<path class=\"ti\" d=\"M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z\"></path><g class=\"ic-a\"><path class=\"af\" d=\"M17.5 2.7C17.864 5.136 17.864 5.136 20.3 5.5C17.864 5.864 17.864 5.864 17.5 8.3C17.136 5.864 17.136 5.864 14.7 5.5C17.136 5.136 17.136 5.136 17.5 2.7Z\"></path></g>"};
const DIGI = {"hola": "<svg class=\"digi\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-8 -10 80 80\"><path d=\"M32 14 Q31 8.5 34.5 5.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"35.2\" cy=\"5\" r=\"3.6\" fill=\"#FF7A1F\"></circle><g fill=\"#FF7A1F\"><ellipse cx=\"23.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse><ellipse cx=\"40.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse></g><ellipse cx=\"11.2\" cy=\"41\" rx=\"3.6\" ry=\"5.6\" fill=\"#8B73FF\" transform=\"rotate(24 11.2 41)\"></ellipse><path d=\"M10.5 39 C10.5 22.5 20 13 32 13 C44 13 53.5 22.5 53.5 39 C53.5 50.5 45 54.5 32 54.5 C19 54.5 10.5 50.5 10.5 39 Z\" fill=\"#8B73FF\"></path><path d=\"M21.4 34.6 Q25.2 28.8 29 34.6\" fill=\"none\" stroke=\"#34333A\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M35 34.6 Q38.8 28.8 42.6 34.6\" fill=\"none\" stroke=\"#34333A\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><ellipse cx=\"19.2\" cy=\"40\" rx=\"2.6\" ry=\"1.6\" fill=\"#FFC9A3\"></ellipse><ellipse cx=\"44.8\" cy=\"40\" rx=\"2.6\" ry=\"1.6\" fill=\"#FFC9A3\"></ellipse><path d=\"M27.8 40.4 Q32 47 36.2 40.4 Z\" fill=\"#34333A\" stroke=\"#34333A\" stroke-width=\"1.4\" stroke-linejoin=\"round\"></path><g><ellipse cx=\"54.8\" cy=\"31.6\" rx=\"3.6\" ry=\"6.2\" fill=\"#8B73FF\" transform=\"rotate(28 54.8 31.6)\"></ellipse></g></svg>", "listo": "<svg class=\"digi\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-8 -10 80 80\"><path d=\"M32 14 Q31 8.5 34.5 5.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"35.2\" cy=\"5\" r=\"3.6\" fill=\"#FF7A1F\"></circle><g fill=\"#FF7A1F\"><ellipse cx=\"23.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse><ellipse cx=\"40.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse></g><ellipse cx=\"11.2\" cy=\"41\" rx=\"3.6\" ry=\"5.6\" fill=\"#8B73FF\" transform=\"rotate(24 11.2 41)\"></ellipse><ellipse cx=\"52.8\" cy=\"41\" rx=\"3.6\" ry=\"5.6\" fill=\"#8B73FF\" transform=\"rotate(-24 52.8 41)\"></ellipse><path d=\"M10.5 39 C10.5 22.5 20 13 32 13 C44 13 53.5 22.5 53.5 39 C53.5 50.5 45 54.5 32 54.5 C19 54.5 10.5 50.5 10.5 39 Z\" fill=\"#8B73FF\"></path><path d=\"M21.4 34.6 Q25.2 28.8 29 34.6\" fill=\"none\" stroke=\"#34333A\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M35 34.6 Q38.8 28.8 42.6 34.6\" fill=\"none\" stroke=\"#34333A\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><ellipse cx=\"19.2\" cy=\"40\" rx=\"2.6\" ry=\"1.6\" fill=\"#FFC9A3\"></ellipse><ellipse cx=\"44.8\" cy=\"40\" rx=\"2.6\" ry=\"1.6\" fill=\"#FFC9A3\"></ellipse><path d=\"M27.8 40.4 Q32 47 36.2 40.4 Z\" fill=\"#34333A\" stroke=\"#34333A\" stroke-width=\"1.4\" stroke-linejoin=\"round\"></path><circle cx=\"58.5\" cy=\"13\" r=\"7.6\" fill=\"#FF7A1F\"></circle><path d=\"M55 13.2 L57.6 15.8 L62.2 10.6\" fill=\"none\" stroke=\"#34333A\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "ups": "<svg class=\"digi\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-8 -10 80 80\"><path d=\"M32 14 Q30.6 8.4 25.8 7.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"24.6\" cy=\"7.6\" r=\"3.6\" fill=\"#FF7A1F\"></circle><g fill=\"#FF7A1F\"><ellipse cx=\"23.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse><ellipse cx=\"40.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse></g><ellipse cx=\"11.2\" cy=\"41\" rx=\"3.6\" ry=\"5.6\" fill=\"#8B73FF\" transform=\"rotate(24 11.2 41)\"></ellipse><ellipse cx=\"52.8\" cy=\"41\" rx=\"3.6\" ry=\"5.6\" fill=\"#8B73FF\" transform=\"rotate(-24 52.8 41)\"></ellipse><path d=\"M10.5 39 C10.5 22.5 20 13 32 13 C44 13 53.5 22.5 53.5 39 C53.5 50.5 45 54.5 32 54.5 C19 54.5 10.5 50.5 10.5 39 Z\" fill=\"#8B73FF\"></path><g><circle cx=\"25.2\" cy=\"33\" r=\"4.6\" fill=\"#34333A\"></circle><circle cx=\"38.8\" cy=\"33\" r=\"4.6\" fill=\"#34333A\"></circle></g><circle cx=\"26.7\" cy=\"31.4\" r=\"1.5\" fill=\"#FFFFFF\"></circle><circle cx=\"40.3\" cy=\"31.4\" r=\"1.5\" fill=\"#FFFFFF\"></circle><ellipse cx=\"32\" cy=\"42.4\" rx=\"2.2\" ry=\"2.6\" fill=\"#34333A\"></ellipse><path d=\"M52.5 14 C54.6 17.6 56.4 19.6 56.4 21.8 A3.9 3.9 0 0 1 48.6 21.8 C48.6 19.6 50.4 17.6 52.5 14 Z\" fill=\"#B9A8FF\"></path></svg>", "escucha": "<svg class=\"digi\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-8 -10 80 80\"><path d=\"M32 14 Q31 8.5 34.5 5.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"35.2\" cy=\"5\" r=\"3.6\" fill=\"#FF7A1F\"></circle><g fill=\"#FF7A1F\"><ellipse cx=\"23.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse><ellipse cx=\"40.5\" cy=\"54.2\" rx=\"6.6\" ry=\"4.2\" fill=\"#FF7A1F\"></ellipse></g><ellipse cx=\"11.2\" cy=\"41\" rx=\"3.6\" ry=\"5.6\" fill=\"#8B73FF\" transform=\"rotate(24 11.2 41)\"></ellipse><ellipse cx=\"52.8\" cy=\"41\" rx=\"3.6\" ry=\"5.6\" fill=\"#8B73FF\" transform=\"rotate(-24 52.8 41)\"></ellipse><path d=\"M10.5 39 C10.5 22.5 20 13 32 13 C44 13 53.5 22.5 53.5 39 C53.5 50.5 45 54.5 32 54.5 C19 54.5 10.5 50.5 10.5 39 Z\" fill=\"#8B73FF\"></path><g><ellipse cx=\"26.8\" cy=\"32.0\" rx=\"4.3\" ry=\"5.2\" fill=\"#34333A\"></ellipse><ellipse cx=\"40.4\" cy=\"32.0\" rx=\"4.3\" ry=\"5.2\" fill=\"#34333A\"></ellipse></g><circle cx=\"28.3\" cy=\"30.0\" r=\"1.5\" fill=\"#FFFFFF\"></circle><circle cx=\"41.9\" cy=\"30.0\" r=\"1.5\" fill=\"#FFFFFF\"></circle><path d=\"M30 42 Q32 43.6 34 42\" fill=\"none\" stroke=\"#34333A\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><g><path d=\"M40.6 2.6 Q42.6 5 40.6 7.4\" fill=\"none\" stroke=\"#FF7A1F\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M43.8 0.4 Q47.2 5 43.8 9.6\" fill=\"none\" stroke=\"#FF7A1F\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M29.8 2.6 Q27.8 5 29.8 7.4\" fill=\"none\" stroke=\"#FF7A1F\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M26.6 0.4 Q23.2 5 26.6 9.6\" fill=\"none\" stroke=\"#FF7A1F\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g></svg>"};

const TZ = 'America/Bogota';

// ── utilidades ─────────────────────────────────────────────────────────────
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// JSON seguro para incrustar en <script type="application/json">.
function jsonScript(v) { return JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ''); }
const nf = new Intl.NumberFormat('es-CO');
function fmt(d, opts) { return new Intl.DateTimeFormat('es-CO', { timeZone: TZ, ...opts }).format(d); }
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function toDate(at) { const d = at ? new Date(at) : null; return d && !isNaN(d) ? d : null; }
function dayKey(d) { return fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' }); }
function longDate(d) { return cap(fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); }
function shortDate(d) { return fmt(d, { day: 'numeric', month: 'short' }).replace('.', ''); }
function timeOf(d) { return fmt(d, { hour: 'numeric', minute: '2-digit' }); }
function wordsOf(chars) { return Math.round((chars || 0) / 6); }
function firstName(user) { return String((user && user.name) || '').trim().split(/\s+/)[0] || ''; }
function initials(name) {
  const p = String(name || '').trim().split(/\s+/).filter(Boolean);
  return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

// ── logo, íconos y Digi ────────────────────────────────────────────────────
function dMark(size = 26) {
  return `<svg class="dmark" width="${size}" height="${size}" viewBox="0 0 ${D_W} ${D_H}" aria-hidden="true" focusable="false">`
    + `<path class="dm-a" d="${D_PATHS[0]}"/><path class="dm-b" d="${D_PATHS[1]}"/><path class="dm-g" d="${D_PATHS[2]}"/></svg>`;
}
const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${D_W} ${D_H}"><path fill="#FF7A1F" d="${D_PATHS[0]}"/><path fill="#8B73FF" d="${D_PATHS[1]}"/><path fill="#FF7A1F" d="${D_PATHS[2]}"/></svg>`);
function ic(name, size = 20, cls = '') {
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}
function logo(href = '/panel') {
  return `<a class="logo" href="${href}" aria-label="Reuniones digiworld">${dMark(26)}<span class="logo-name">digiworld</span><span class="logo-prod">Reuniones</span></a>`;
}

// ── resumen: «**Tema:** …», «**Puntos clave:**» + viñetas, etc. ─────────────
function inlineMd(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
function isUnavailable(s) { const t = String(s || '').trim(); return !t || /^\(.*\)$/s.test(t); }
function parseSummary(text) {
  const out = { topic: '', heading: '', sections: [], unavailable: isUnavailable(text), reason: '' };
  if (out.unavailable) { out.reason = String(text || '').trim().replace(/^\(|\)$/g, ''); return out; }
  let cur = null;
  let first = true;
  const push = () => { if (cur && (cur.items.length || cur.paras.length)) out.sections.push(cur); };
  for (const raw of String(text).split('\n')) {
    const ln = raw.trim();
    if (!ln || /^([-*_])(\s*\1){2,}$/.test(ln)) continue;
    const md = ln.match(/^#{1,2}\s+(.+?)\s*#*$/);
    if (first && md && !/:\s*$/.test(md[1]) && !/^(resumen|summary|notas|minuta|acta)\b/i.test(md[1].replace(/\*\*/g, ''))) {
      out.heading = md[1].replace(/\*\*/g, '').trim(); first = false; continue;
    }
    first = false;
    const h = ln.match(/^(?:#{1,4}\s*)?\*\*(.+?):?\*\*:?\s*(.*)$/) || ln.match(/^#{1,4}\s+(.+?):?\s*$/);
    if (h) {
      const title = h[1].replace(/:$/, '').trim();
      const rest = (h[2] || '').trim();
      if (/^tema$/i.test(title)) { out.topic = rest.replace(/^\*\*|\*\*$/g, ''); continue; }
      push(); cur = { title, items: [], paras: [] };
      if (rest) cur.paras.push(rest);
      continue;
    }
    const b = ln.match(/^(?:[-*•–]|\d+[.)])\s+(.*)$/);
    if (!cur) cur = { title: '', items: [], paras: [] };
    if (b) cur.items.push(b[1]); else cur.paras.push(ln);
  }
  push();
  return out;
}
function summaryPlain(text) { return String(text || '').replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '').trim(); }
function sectionIcon(title) {
  const t = title.toLowerCase();
  if (/decisi|acuerdo|cierre|conclusi/.test(t)) return 'listo';
  if (/tarea|pr[oó]ximo|pendiente|acci/.test(t)) return 'tareas';
  if (/riesgo|alerta/.test(t)) return 'alerta';
  if (/punto|clave|resumen|insight/.test(t)) return 'idea';
  return 'info';
}

// ── transcripción: una línea por turno, «Nombre: texto» ────────────────────
const NAME_RE = /^([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü.'-]*(?: [A-ZÁÉÍÓÚÑa-záéíóúñ][A-Za-zÁÉÍÓÚÑáéíóúñü.'-]*){0,4}):\s*(.*)$/;
function parseTranscript(text) {
  const turns = [];
  const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  for (const ln of lines) {
    const m = ln.match(NAME_RE);
    if (m && m[1].length <= 40) turns.push({ speaker: m[1], text: m[2] });
    else if (turns.length) turns[turns.length - 1].text += (turns[turns.length - 1].text ? ' ' : '') + ln;
    else turns.push({ speaker: '', text: ln });
  }
  // Une turnos seguidos del mismo hablante.
  const merged = [];
  for (const t of turns) {
    const last = merged[merged.length - 1];
    if (last && last.speaker === t.speaker) last.text += ' ' + t.text; else merged.push({ ...t });
  }
  const speakers = [];
  for (const t of merged) if (t.speaker && !speakers.includes(t.speaker)) speakers.push(t.speaker);
  return { turns: merged.filter((t) => t.text.trim()), speakers };
}

// ── datos derivados de una reunión ─────────────────────────────────────────
function meetingInfo(m) {
  const d = toDate(m.at);
  const s = parseSummary(m.summary);
  const actions = Array.isArray(m.actions) ? m.actions : null;
  const total = actions ? actions.length : (typeof m.actionsTotal === 'number' ? m.actionsTotal : 0);
  const pending = actions ? actions.filter((a) => !a.done).length : (typeof m.actionsPending === 'number' ? m.actionsPending : 0);
  const words = wordsOf(m.chars != null ? m.chars : (m.transcript || '').length);
  const fallback = d ? `Reunión del ${fmt(d, { day: 'numeric', month: 'long' })}` : 'Reunión';
  const raw = String(m.summary || '').trim();
  // Estado: con resumen · en proceso (aún no llega) · sin resumen (falló) · sin voz.
  const state = !s.unavailable ? 'summary' : (words === 0 || /sin voz/i.test(raw)) ? 'silent' : raw ? 'nosummary' : 'processing';
  return { d, s, words, total, pending, state, title: s.topic || s.heading || fallback, hasSummary: state === 'summary' };
}

// ── piezas compartidas ─────────────────────────────────────────────────────
const CSS = `
:root{
 --mandarina:#FF7A1F;--violeta:#8B73FF;--lila:#B9A8FF;--grafito:#34333A;--crema:#FFF8F2;--durazno:#FFC9A3;
 --bg:#FFF8F2;--surface:#FFFFFF;--sunk:#FBF4EC;--ink:#34333A;--muted:#5E5866;--line:#EFE4D9;--line-strong:#8A8291;
 --accent:#FF7A1F;--on-accent:#34333A;--accent-ink:#B84500;--ai:#8B73FF;--ai-ink:#4B3BA8;--ai-soft:#F2EEF7;
 --chip:#FFE9D9;--chip-ink:#7A3A10;--hl:#FFC9A3;--icon-tint:#E4DCFF;--focus:#6B4FF5;
 --ok:#1F7A4D;--ok-soft:#E3F4EA;--err:#B3261E;--err-soft:#FDECEA;
 --shadow:0 14px 34px rgba(52,51,58,.08);--shadow-sm:0 1px 2px rgba(52,51,58,.05),0 4px 14px rgba(52,51,58,.05);
 --d-a:#FF7A1F;--d-b:#8B73FF;--d-g:#FF7A1F;
 --sp1:#4B3BA8;--sp1-bg:#E9E3FF;--sp2:#B84500;--sp2-bg:#FFE9D9;--sp3:#1F6F6B;--sp3-bg:#DDF2F0;--sp4:#8A2D6B;--sp4-bg:#F8E1F0;
 --r-sm:10px;--r-md:16px;--r-lg:24px;--r-xl:32px;
 --font:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
 color-scheme:light dark;
}
@media (prefers-color-scheme:dark){:root{
 --bg:#34333A;--surface:#403F47;--sunk:#3A3940;--ink:#FFF8F2;--muted:#C9C5CF;--line:#4E4D55;--line-strong:#8E8B97;
 --accent:#FF8A3D;--on-accent:#34333A;--accent-ink:#FF9D5C;--ai:#C9BBFF;--ai-ink:#C9BBFF;--ai-soft:#4A4560;
 --chip:#4A3A30;--chip-ink:#FFC9A3;--hl:#7A3A10;--icon-tint:#4E4A5E;--focus:#C9BBFF;
 --ok:#7FD6A6;--ok-soft:#263B30;--err:#FF9A8F;--err-soft:#4A2B29;
 --shadow:0 14px 34px rgba(0,0,0,.35);--shadow-sm:0 1px 2px rgba(0,0,0,.2),0 4px 14px rgba(0,0,0,.2);
 --d-a:#FF8A3D;--d-b:#B9A8FF;--d-g:#FF8A3D;
 --sp1:#C9BBFF;--sp1-bg:#4A4560;--sp2:#FFC9A3;--sp2-bg:#4A3A30;--sp3:#9BE0DA;--sp3-bg:#26403E;--sp4:#F3B4DD;--sp4-bg:#4A2D40;
}}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-padding-top:136px}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:var(--font);font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased}
main{flex:1 0 auto}
h1,h2,h3,p{margin:0}
a{color:inherit}
button,input{font:inherit;color:inherit}
:where(a,button,input,summary,[tabindex]):focus-visible{outline:3px solid var(--focus);outline-offset:2px;border-radius:8px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.skip{position:absolute;left:12px;top:-60px;z-index:60;padding:10px 16px;border-radius:999px;background:var(--ink);color:var(--bg);font-weight:800;text-decoration:none}
.skip:focus{top:12px}
[hidden]{display:none!important}

/* íconos del banco de la marca (duotono) */
.ic{display:inline-block;flex:none;vertical-align:middle;overflow:visible}
.ic .i{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ic .ti{fill:var(--icon-tint);stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ic .t{fill:var(--icon-tint)}
.ic .if{fill:currentColor}
.ic .a{fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ic .af{fill:var(--accent)}
.flip{transform:scaleX(-1)}
.dm-a{fill:var(--d-a)}.dm-b{fill:var(--d-b)}.dm-g{fill:var(--d-g)}
.digi{display:block;color:var(--ink)}

/* logo y barra superior */
.logo{display:inline-flex;align-items:center;gap:8px;min-height:44px;text-decoration:none;color:var(--ink)}
.logo-name{font-weight:800;font-size:20px;letter-spacing:-.04em}
.logo-prod{margin-left:4px;padding:3px 10px;border-radius:999px;background:var(--ai-soft);color:var(--ai-ink);font-size:12px;font-weight:800;letter-spacing:.02em}
.top{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:saturate(1.4) blur(12px);-webkit-backdrop-filter:saturate(1.4) blur(12px);border-bottom:1px solid var(--line)}
.top-in{max-width:1160px;margin:0 auto;padding:10px clamp(16px,4vw,32px);display:flex;align-items:center;justify-content:space-between;gap:12px}
.me{display:flex;align-items:center;gap:10px}
.avatar{width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--chip);color:var(--chip-ink);font-size:14px;font-weight:800;flex:none}
.me-name{font-size:14px;font-weight:700}

/* botones */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border-radius:999px;border:0;font-size:16px;font-weight:800;letter-spacing:-.01em;text-decoration:none;cursor:pointer;transition:transform .12s ease,box-shadow .2s ease,background .2s ease,opacity .2s}
.btn:active{transform:translateY(1px)}
.btn-primary{background:var(--accent);color:var(--on-accent);box-shadow:0 8px 20px -8px color-mix(in srgb,var(--accent) 70%,transparent)}
.btn-primary:hover{box-shadow:0 12px 26px -8px color-mix(in srgb,var(--accent) 80%,transparent)}
.btn-dark{background:var(--ink);color:var(--bg)}
.btn-ghost{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
.btn-ghost:hover{box-shadow:inset 0 0 0 1.5px var(--line-strong)}
.btn-sm{min-height:40px;padding:0 14px;font-size:14px}
.btn-block{width:100%}
.btn[disabled]{opacity:.75;cursor:progress}
.spin{display:none;width:18px;height:18px;border-radius:50%;border:2.5px solid currentColor;border-right-color:transparent;animation:spin .7s linear infinite}
.is-busy .spin{display:inline-block}
@keyframes spin{to{transform:rotate(360deg)}}
.link{color:var(--ai-ink);font-weight:700;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px}
.link-sm{font-size:14px}

/* formularios */
.field{display:flex;flex-direction:column;gap:6px}
.field + .field{margin-top:16px}
.label-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
label{font-size:14px;font-weight:800}
.input{width:100%;min-height:52px;padding:12px 16px;border-radius:var(--r-md);border:1.5px solid var(--line);background:var(--surface);font-size:16px;transition:border-color .15s,box-shadow .15s}
.input::placeholder{color:color-mix(in srgb,var(--muted) 70%,transparent)}
.input:hover{border-color:var(--line-strong)}
.input:focus{outline:none;border-color:var(--ai);box-shadow:0 0 0 4px color-mix(in srgb,var(--ai) 22%,transparent)}
.pw{position:relative}
.pw .input{padding-right:56px}
.pw-toggle{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:44px;height:44px;border:0;border-radius:12px;background:transparent;color:var(--muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.pw-toggle:hover{background:var(--ai-soft);color:var(--ink)}
.pw-toggle .slash{display:none}
.pw-toggle.on .slash{display:block}
.hint{font-size:13px;color:var(--muted);display:flex;align-items:center;gap:6px}
.hint.warn{color:var(--accent-ink);font-weight:700}
.meter{height:6px;border-radius:999px;background:var(--line);overflow:hidden}
.meter i{display:block;height:100%;width:0;border-radius:inherit;background:var(--err);transition:width .25s,background .25s}
.alert{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:var(--r-md);font-size:14px;font-weight:600;line-height:1.45}
.alert.err{background:var(--err-soft);color:var(--err)}
.alert.ok{background:var(--ok-soft);color:var(--ok)}

/* autenticación: panel de marca + formulario */
.auth{display:grid;min-height:100vh;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr}
.auth-brand{position:relative;overflow:hidden;background:var(--grafito);color:var(--crema);padding:20px clamp(16px,5vw,56px)}
.auth-brand .logo{color:var(--crema)}
.auth-brand .logo-prod{background:rgba(201,187,255,.18);color:#C9BBFF}
.auth-brand .dm-a,.auth-brand .dm-g{fill:#FF8A3D}.auth-brand .dm-b{fill:#B9A8FF}
.auth-pitch{display:none}
.auth-main{display:flex;align-items:flex-start;justify-content:center;padding:28px clamp(16px,5vw,56px) 40px}
.auth-card{width:100%;max-width:420px}
.auth-title{font-size:clamp(28px,2vw + 18px,36px);line-height:1.1;font-weight:800;letter-spacing:-.035em}
.auth-sub{margin-top:8px;color:var(--muted)}
.auth-form{margin-top:24px;display:flex;flex-direction:column}
.auth-form .btn{margin-top:24px}
.auth-alt{margin-top:20px;font-size:14px;color:var(--muted);text-align:center}
.auth-card .alert{margin-top:20px}
.state{display:flex;flex-direction:column;align-items:flex-start;gap:14px}
.state-ic{width:64px;height:64px;border-radius:20px;display:inline-flex;align-items:center;justify-content:center;background:var(--ai-soft);color:var(--ink)}
.state-ic.ok{background:var(--ok-soft);color:var(--ok)}
.cap{position:absolute;border-radius:999px;pointer-events:none;display:none}
.auth-brand .digi-wrap{position:absolute;width:56px;height:56px;right:clamp(16px,5vw,56px);top:14px;color:var(--crema)}
@media (prefers-color-scheme:dark){.auth-brand{background:#2A2930}}
@media (min-width:900px){
 .auth{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);grid-template-rows:none}
 .auth-brand{display:flex;flex-direction:column;justify-content:center;padding:96px clamp(32px,5vw,72px);min-height:100vh}
 .auth-brand > .logo{position:absolute;top:36px;left:clamp(32px,5vw,72px)}
 .auth-pitch{display:flex;flex-direction:column;gap:22px;max-width:460px;position:relative;z-index:1}
 .auth-main{align-items:center;padding:48px}
 .cap{display:block}
 .auth-brand .cap-a{width:300px;height:116px;background:#B9A8FF;right:-110px;top:9%;transform:rotate(-14deg)}
 .auth-brand .cap-b{width:340px;height:126px;background:#FFC9A3;right:-90px;bottom:-34px;transform:rotate(9deg)}
 .auth-brand .digi-wrap{width:140px;height:140px;top:auto;right:clamp(28px,4vw,64px);bottom:44px}
}
.auth-h{font-size:clamp(36px,2.4vw + 18px,52px);line-height:1.04;font-weight:800;letter-spacing:-.045em}
.hl{background:linear-gradient(transparent 60%,color-mix(in srgb,var(--mandarina) 70%,transparent) 60%);padding:0 .06em}
.auth-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px}
.auth-list li{display:flex;gap:12px;align-items:flex-start;font-size:16px;line-height:1.5;color:#E9E4EF}
.auth-list b{color:#FFF8F2}
.auth-list .ic{--icon-tint:#4E4A5E;color:#FFF8F2;margin-top:1px}
.chip{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:5px 12px;border-radius:999px;font-size:13px;font-weight:800}
.chip-ai{background:rgba(201,187,255,.16);color:#C9BBFF}
.foot{padding:28px 16px 32px;text-align:center;font-size:13px;color:var(--muted)}
.foot b{color:var(--ink)}
.auth-page .foot{display:none}

/* páginas internas */
.page{max-width:1160px;margin:0 auto;padding:28px clamp(16px,4vw,32px) 24px}
.eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--accent-ink)}
.h1{font-size:clamp(28px,1.8vw + 18px,40px);line-height:1.08;font-weight:800;letter-spacing:-.035em;text-wrap:balance}
.lead{margin-top:8px;color:var(--muted);max-width:640px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:var(--shadow-sm)}

/* tablero */
.hello{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px}
.hello .eyebrow{margin-bottom:8px}
.hi-digi{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.2em;margin-left:.22em}
.hi-digi .digi{width:100%;height:100%}
.stats{margin-top:24px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (min-width:760px){.stats{grid-template-columns:repeat(4,minmax(0,1fr))}}
.stat{display:flex;flex-direction:column;gap:2px;padding:16px 18px;border-radius:var(--r-md);background:var(--surface);border:1px solid var(--line)}
.stat .ic{margin-bottom:8px}
.stat b{font-size:26px;line-height:1.1;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.stat span{font-size:13px;font-weight:600;color:var(--muted)}
.stat.hot{background:var(--chip);border-color:transparent}
.stat.hot span{color:var(--chip-ink)}
.toolbar{margin-top:28px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.search{position:relative;flex:1 1 300px;max-width:460px;display:flex;align-items:center}
.search .ic{position:absolute;left:14px;color:var(--muted);pointer-events:none}
.search .input{min-height:46px;padding-left:44px;border-radius:999px}
.filters{display:flex;gap:8px;overflow-x:auto;padding:2px;scrollbar-width:none;max-width:100%}
.filters::-webkit-scrollbar{display:none}
.fchip{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:0;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}
.fchip span{font-size:12px;font-weight:800;color:var(--muted)}
.fchip[aria-pressed="true"]{background:var(--ink);color:var(--bg);box-shadow:none}
.fchip[aria-pressed="true"] span{color:inherit;opacity:.75}
.group{margin:28px 0 10px;font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.mlist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.mcard{display:flex;align-items:center;gap:16px;padding:16px 18px;border-radius:var(--r-lg);background:var(--surface);border:1px solid var(--line);text-decoration:none;color:inherit;transition:transform .2s ease,box-shadow .2s ease,border-color .2s}
.mcard:hover{transform:translateY(-2px);box-shadow:var(--shadow);border-color:var(--line-strong)}
.mic{flex:none;width:52px;height:52px;border-radius:16px;display:inline-flex;align-items:center;justify-content:center;background:var(--ai-soft);color:var(--ink)}
.mic.wait{background:var(--chip)}
.mic.mute{background:var(--sunk);color:var(--muted)}
.mbody{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.mtitle{font-size:17px;font-weight:800;letter-spacing:-.015em;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mmeta{font-size:13px;font-weight:600;color:var(--muted)}
.mbadges{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;background:var(--sunk);color:var(--muted);white-space:nowrap}
.badge.ai{background:var(--ai-soft);color:var(--ai-ink)}
.badge.hot{background:var(--chip);color:var(--chip-ink)}
.badge.ok{background:var(--ok-soft);color:var(--ok)}
.mgo{flex:none;color:var(--muted);transition:transform .2s}
.mcard:hover .mgo{transform:translateX(3px);color:var(--ink)}
.empty{margin-top:24px;padding:clamp(28px,5vw,48px);text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px}
.empty .digi{width:112px;height:112px}
.empty h2{font-size:22px;font-weight:800;letter-spacing:-.02em}
.empty p{color:var(--muted);max-width:460px}

/* detalle de reunión */
.crumbs{margin-bottom:14px}
.crumbs a{display:inline-flex;align-items:center;gap:6px;min-height:40px;font-size:14px;font-weight:700;color:var(--muted);text-decoration:none}
.crumbs a:hover{color:var(--ink)}
.dhead{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 24px}
.dhead-txt{flex:1 1 520px;min-width:0;display:flex;flex-direction:column;gap:10px}
.dmeta{display:flex;flex-wrap:wrap;gap:6px}
.dtools{display:flex;flex-wrap:wrap;gap:8px}
.tabs{position:sticky;top:65px;z-index:30;margin:20px calc(-1 * clamp(16px,4vw,32px)) 0;padding:10px clamp(16px,4vw,32px);display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.tabs::-webkit-scrollbar{display:none}
.tabs a{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;color:var(--muted);box-shadow:inset 0 0 0 1.5px var(--line);background:var(--surface)}
.tabs a span{font-size:12px;font-weight:800}
.tabs a.on{background:var(--ink);color:var(--bg);box-shadow:none}
.dgrid{margin-top:12px;display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
.player{position:relative;border-radius:var(--r-lg);overflow:hidden;background:#000;aspect-ratio:16/9;box-shadow:var(--shadow)}
.player video{display:block;width:100%;height:100%;background:#000}
.novideo{aspect-ratio:auto;padding:28px;display:flex;align-items:center;gap:14px;background:var(--sunk);border:1.5px dashed var(--line);border-radius:var(--r-lg);box-shadow:none;color:var(--muted)}
.box{padding:clamp(18px,2.5vw,28px)}
.box-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin-bottom:16px}
.box-title{display:flex;align-items:center;gap:10px;font-size:20px;font-weight:800;letter-spacing:-.02em}
.topic{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:var(--r-md);background:var(--ai-soft);margin-bottom:18px}
.topic b{display:block;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--ai-ink)}
.topic p{font-weight:700;line-height:1.45}
.ssec + .ssec{margin-top:18px;padding-top:18px;border-top:1px solid var(--line)}
.ssec h3{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:800;margin-bottom:8px}
.ssec ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.ssec li{position:relative;padding-left:18px;line-height:1.55}
.ssec li::before{content:"";position:absolute;left:3px;top:.62em;width:7px;height:7px;border-radius:50%;background:var(--lila)}
.ssec p + p,.ssec p + ul,.ssec ul + p{margin-top:8px}
.ssec strong{font-weight:800}
.soft{display:flex;gap:12px;align-items:center;padding:16px;border-radius:var(--r-md);background:var(--sunk);color:var(--muted)}
.soft .digi{width:56px;height:56px;flex:none}
.soft b{color:var(--ink)}
.progress{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.progress-row{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:var(--muted)}
.bar{height:8px;border-radius:999px;background:var(--line);overflow:hidden}
.bar i{display:block;height:100%;border-radius:inherit;background:var(--ok);transition:width .35s ease}
.todos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.todo{width:100%;display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:var(--r-md);border:1.5px solid var(--line);background:var(--surface);text-align:left;cursor:pointer;transition:border-color .15s,background .2s}
.todo:hover{border-color:var(--ai)}
.tick{flex:none;width:24px;height:24px;margin-top:1px;border-radius:8px;border:2px solid var(--line-strong);display:inline-flex;align-items:center;justify-content:center;color:#fff;transition:background .2s,border-color .2s,transform .2s}
.tick svg{opacity:0;transform:scale(.4);transition:opacity .15s,transform .2s}
.todo-txt{flex:1;min-width:0;font-size:15px;line-height:1.5;font-weight:600}
.todo-when{display:block;margin-top:2px;font-size:12px;font-weight:700;color:var(--ok)}
.todo[aria-checked="true"]{background:var(--sunk);border-color:transparent}
.todo[aria-checked="true"] .tick{background:var(--ok);border-color:var(--ok)}
.todo[aria-checked="true"] .tick svg{opacity:1;transform:none}
.todo[aria-checked="true"] .todo-t{color:var(--muted);text-decoration:line-through;text-decoration-thickness:1.5px}
.todo.pop .tick{animation:pop .3s ease}
@keyframes pop{50%{transform:scale(1.2)}}
.legend{display:flex;flex-wrap:wrap;gap:6px}
.who{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 4px;border-radius:999px;font-size:13px;font-weight:700;background:var(--sunk)}
.who i{width:22px;height:22px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:10px;font-weight:800}
.tx-tools{position:relative;display:flex;align-items:center;margin-bottom:14px}
.tx-tools .search{flex:1;max-width:none}
.tx-tools .search .input{padding-right:124px}
.tx-count{position:absolute;right:18px;top:50%;transform:translateY(-50%);font-size:13px;font-weight:700;color:var(--muted);pointer-events:none;white-space:nowrap}
.tx{position:relative}
.tx.clip{max-height:560px;overflow:hidden}
.tx.clip::after{content:"";position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(transparent,var(--surface))}
.turn{display:grid;grid-template-columns:36px minmax(0,1fr);gap:12px;padding:12px 0}
.turn + .turn{border-top:1px solid var(--line)}
.turn .av{width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800}
.turn .spk{display:block;font-size:14px;font-weight:800;margin-bottom:2px}
.turn p{font-size:15px;line-height:1.7;color:var(--ink)}
.c1{background:var(--sp1-bg);color:var(--sp1)}.c2{background:var(--sp2-bg);color:var(--sp2)}.c3{background:var(--sp3-bg);color:var(--sp3)}.c4{background:var(--sp4-bg);color:var(--sp4)}
.t1 .spk{color:var(--sp1)}.t2 .spk{color:var(--sp2)}.t3 .spk{color:var(--sp3)}.t4 .spk{color:var(--sp4)}
mark{background:var(--hl);color:inherit;border-radius:4px;padding:0 2px}
mark.cur{outline:2px solid var(--accent)}
.more{margin-top:12px;display:flex;justify-content:center}
@media (min-width:1024px){
 .dgrid{grid-template-columns:minmax(0,1fr) 360px;grid-template-areas:"video actions" "summary actions" "transcript actions";align-items:start;gap:24px}
 .d-video{grid-area:video}.d-summary{grid-area:summary}.d-transcript{grid-area:transcript}
 .d-actions{grid-area:actions;position:sticky;top:128px;max-height:calc(100vh - 148px);overflow:auto}
 .tabs .tab-acc{display:none}
}
@media (max-width:599px){
 .me-name{display:none}
 .me .btn{width:40px;padding:0}
 .me .btn span{display:none}
 .logo-name{font-size:18px}
 .mcard{padding:14px;gap:12px;align-items:flex-start}
 .mic{width:44px;height:44px;border-radius:14px}
 .mgo{display:none}
 .dtools .btn span{display:none}
 .tabs{gap:6px}
 .tabs a{padding:0 12px}
 .tabs a .ic{display:none}
 .dtools .btn{width:44px;padding:0}
 .turn{grid-template-columns:28px minmax(0,1fr);gap:10px}
 .turn .av{width:28px;height:28px;font-size:10px}
}

/* unir el notetaker a una reunión */
.join{margin-top:24px;padding:clamp(18px,3vw,28px);background:linear-gradient(135deg,var(--surface) 55%,color-mix(in srgb,var(--ai-soft) 75%,var(--surface)))}
.join-head{display:flex;gap:14px;align-items:flex-start}
.join-digi{flex:none}
.join-digi .digi{width:56px;height:56px}
.join-title{font-size:20px;line-height:1.25;font-weight:800;letter-spacing:-.02em}
.join-sub{margin-top:4px;color:var(--muted);font-size:15px;max-width:640px}
.join-form{margin-top:18px}
.join-row{display:flex;gap:10px;align-items:stretch}
.join-input{position:relative;flex:1;min-width:0}
.join-input .ic{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--muted);pointer-events:none}
.join-input .input{padding-left:48px}
.join-row .btn{min-height:52px;flex:none;min-width:150px}
.join-when{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.seg{position:relative;display:inline-flex}
.seg input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.seg span{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:999px;font-size:14px;font-weight:700;background:var(--surface);color:var(--muted);box-shadow:inset 0 0 0 1.5px var(--line)}
.seg input:checked + span{background:var(--ink);color:var(--bg);box-shadow:none}
.seg input:focus-visible + span{outline:3px solid var(--focus);outline-offset:2px}
.join-at{width:auto;min-height:40px;padding:6px 14px;font-size:14px;border-radius:999px}
.join-msg{margin-top:10px;min-height:20px}
.join-msg:empty{margin-top:0;min-height:0}
.join-msg.err{color:var(--err);font-weight:700}
.join-msg.ok{color:var(--ok);font-weight:700}
.live{margin-top:4px}
.live-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.live-item{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:var(--r-lg);background:var(--surface);border:1px solid var(--line)}
.live-ic{flex:none;width:44px;height:44px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;background:var(--sunk);color:var(--ink)}
.live-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.live-title{font-size:15px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.live-url{margin-left:8px;font-size:13px;font-weight:600;color:var(--muted)}
.live-status{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px;font-weight:700;color:var(--muted)}
.live-ago{font-weight:600;color:var(--muted)}
.live-ago::before{content:"· "}
.tone-accent .live-ic{background:var(--chip)}
.tone-ai .live-ic{background:var(--ai-soft)}
.tone-ok .live-ic{background:var(--ok-soft)}.tone-ok .live-status{color:var(--ok)}
.tone-err .live-ic,.tone-rec .live-ic{background:var(--err-soft);color:var(--err)}.tone-err .live-status,.tone-rec .live-status{color:var(--err)}
.tone-warn{border-color:color-mix(in srgb,var(--accent) 60%,var(--line));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 14%,transparent)}
.tone-warn .live-ic{background:var(--chip);color:var(--accent-ink)}.tone-warn .live-status{color:var(--accent-ink)}
.tone-mute{opacity:.8}
.rec-dot{width:9px;height:9px;border-radius:50%;background:var(--err);animation:blink 1.2s ease-in-out infinite}
.pulse .live-ic{animation:pulse 1.6s ease-in-out infinite}
@keyframes blink{50%{opacity:.25}}
@keyframes pulse{50%{transform:scale(.9)}}
@media (max-width:599px){
 .join-row{flex-direction:column}
 .join-row .btn{width:100%}
 .join-digi .digi{width:44px;height:44px}
 .join-title{font-size:18px}
 .live-url{display:block;margin-left:0;overflow:hidden;text-overflow:ellipsis}
 .live-item{align-items:flex-start;flex-wrap:wrap}
 .live-body{flex-basis:calc(100% - 58px)}
 .live-ago{display:block;width:100%;font-size:13px}
 .live-ago::before{content:none}
 .live-item .btn{margin-left:58px}
}

/* cambiar contraseña */
.pw-card{max-width:480px;margin:16px auto 0;padding:clamp(20px,4vw,32px)}

/* aviso flotante */
.toast{position:fixed;left:50%;bottom:24px;z-index:70;transform:translate(-50%,20px);opacity:0;display:flex;align-items:center;gap:8px;padding:12px 18px;border-radius:999px;background:var(--ink);color:var(--bg);font-size:14px;font-weight:700;box-shadow:var(--shadow);transition:opacity .2s,transform .25s;pointer-events:none}
.toast.show{opacity:1;transform:translate(-50%,0)}

@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
@media print{
 .top,.tabs,.dtools,.tx-tools,.more,.skip,.foot,.d-video,.toast{display:none!important}
 body{background:#fff;color:#000}
 .card{box-shadow:none;border-color:#ddd}
 .tx.clip{max-height:none}.tx.clip::after{display:none}
 .dgrid{display:block}.dgrid > * + *{margin-top:16px}
 .d-actions{position:static;max-height:none}
}
`;

function shell({ title, body, user = null, auth = false, scripts = '' }) {
  const top = auth ? '' : `<header class="top"><div class="top-in">
  ${logo()}
  <div class="me">
   ${user ? `<span class="avatar" aria-hidden="true">${esc(initials(user.name))}</span><span class="me-name">${esc(user.name || '')}</span>` : ''}
   <a class="btn btn-ghost btn-sm" href="/panel/password" aria-label="Cambiar contraseña">${ic('seguridad', 18)}<span>Contraseña</span></a>
   <a class="btn btn-ghost btn-sm" href="/panel/logout" aria-label="Salir">${ic('externo', 18)}<span>Salir</span></a>
  </div>
 </div></header>`;
  return `<!doctype html><html lang="es"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#FFF8F2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#34333A" media="(prefers-color-scheme: dark)">
<title>${esc(title)} · Reuniones digiworld</title>
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head><body class="${auth ? 'auth-page' : 'app-page'}">
<a class="skip" href="#main">Saltar al contenido</a>
${top}
<main id="main">${body}</main>
<footer class="foot">Hecho con <b>digiworld</b> · Tú + IA</footer>
<div class="toast" role="status" aria-live="polite"></div>
<script>
window.dwToast=function(msg){var t=document.querySelector('.toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show')},2200)};
</script>
${scripts}
</body></html>`;
}

// ── autenticación ──────────────────────────────────────────────────────────
const EYE = `<svg class="ic" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS.supervision}<path class="i slash" d="M4 4l16 16"/></svg>`;
function pwField({ id, name, label, autocomplete, extra = '', aside = '', minlength = '', after = '' }) {
  return `<div class="field">
   <div class="label-row"><label for="${id}">${label}</label>${aside}</div>
   <div class="pw"><input class="input" id="${id}" type="password" name="${name}" required ${minlength ? `minlength="${minlength}"` : ''} autocomplete="${autocomplete}" ${extra}>
    <button type="button" class="pw-toggle" aria-label="Mostrar contraseña" aria-pressed="false" aria-controls="${id}">${EYE}</button></div>
   <p class="hint warn caps" hidden>${ic('alerta', 16)}Bloq Mayús está activado</p>${after}
  </div>`;
}
function submitBtn(label, cls = 'btn-primary') {
  return `<button class="btn ${cls} btn-block" type="submit"><span class="spin" aria-hidden="true"></span><span class="btn-label">${label}</span></button>`;
}
function alertBox(kind, msg) {
  return msg ? `<div class="alert ${kind}" role="${kind === 'err' ? 'alert' : 'status'}">${ic(kind === 'err' ? 'alerta' : 'listo', 18)}<span>${esc(msg)}</span></div>` : '';
}
const AUTH_JS = `<script>
(function(){
 document.querySelectorAll('.pw-toggle').forEach(function(b){b.addEventListener('click',function(){var i=document.getElementById(b.getAttribute('aria-controls'));var show=i.type==='password';i.type=show?'text':'password';b.classList.toggle('on',show);b.setAttribute('aria-pressed',show);b.setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña');i.focus();});});
 document.querySelectorAll('input[type=password]').forEach(function(i){var c=i.closest('.field').querySelector('.caps');function f(e){if(e.getModifierState)c.hidden=!e.getModifierState('CapsLock');}i.addEventListener('keydown',f);i.addEventListener('keyup',f);i.addEventListener('blur',function(){c.hidden=true;});});
 var meter=document.querySelector('[data-meter]');
 if(meter){var pw=document.getElementById(meter.dataset.meter),bar=meter.querySelector('i'),lab=document.querySelector('[data-meter-label]');
  pw.addEventListener('input',function(){var v=pw.value,s=0;if(v.length>=10)s++;if(v.length>=14)s++;if(/[A-ZÁÉÍÓÚÑ]/.test(v)&&/[a-záéíóúñ]/.test(v))s++;if(/\\d/.test(v)&&/[^\\w\\s]/.test(v))s++;
   var c=['var(--err)','var(--err)','var(--accent)','var(--ok)','var(--ok)'][s],t=['Muy corta','Débil','Aceptable','Buena','Fuerte'][s];bar.style.width=(v?Math.max(s,1)*25:0)+'%';bar.style.background=c;lab.textContent=v?t:'Mínimo 10 caracteres';});}
 document.querySelectorAll('form[data-busy]').forEach(function(f){f.addEventListener('submit',function(e){
  if(f.password2&&f.password.value!==f.password2.value){e.preventDefault();var m=f.querySelector('[data-mismatch]');m.hidden=false;f.password2.focus();return;}
  var b=f.querySelector('[type=submit]'),l=b.querySelector('.btn-label');l.dataset.label=l.dataset.label||l.textContent;b.disabled=true;b.classList.add('is-busy');l.textContent=f.dataset.busy;});});
 window.addEventListener('pageshow',function(){document.querySelectorAll('[type=submit]').forEach(function(b){var l=b.querySelector('.btn-label');b.disabled=false;b.classList.remove('is-busy');if(l&&l.dataset.label)l.textContent=l.dataset.label;});});
})();
</script>`;

function authShell(title, inner) {
  const body = `<div class="auth">
  <section class="auth-brand">
   <div class="cap cap-a" aria-hidden="true"></div><div class="cap cap-b" aria-hidden="true"></div>
   ${logo('/panel')}
   <div class="auth-pitch">
    <span class="chip chip-ai">${ic('chispa-ia', 16)}Tú + IA</span>
    <h2 class="auth-h">Tus reuniones, <span class="hl">en limpio.</span></h2>
    <ul class="auth-list">
     <li>${ic('videollamada', 24)}<span><b>Grabadas y transcritas</b> por hablante, sin tomar notas.</span></li>
     <li>${ic('chispa-ia', 24)}<span><b>Resumen con IA:</b> tema, puntos clave, decisiones y tareas.</span></li>
     <li>${ic('tareas', 24)}<span><b>Accionables</b> que marcas a medida que avanzas.</span></li>
    </ul>
   </div>
   <div class="digi-wrap" aria-hidden="true">${DIGI.hola}</div>
  </section>
  <section class="auth-main"><div class="auth-card">${inner}</div></section>
 </div>`;
  return shell({ title, body, auth: true, scripts: AUTH_JS });
}

function login(err) {
  return authShell('Ingresar', `
  <h1 class="auth-title">Ingresar</h1>
  <p class="auth-sub">Tus reuniones, transcripciones y resúmenes con IA, en un solo lugar.</p>
  ${alertBox('err', err)}
  <form class="auth-form" method="post" action="/panel/login" data-busy="Entrando…">
   <div class="field"><label for="email">Correo</label>
    <input class="input" id="email" type="email" name="email" required autofocus autocomplete="username" inputmode="email" placeholder="nombre@empresa.com"></div>
   ${pwField({ id: 'password', name: 'password', label: 'Contraseña', autocomplete: 'current-password', aside: '<a class="link link-sm" href="/panel/forgot">¿La olvidaste?</a>' })}
   ${submitBtn('Entrar')}
  </form>
  <p class="auth-alt">Acceso privado para el equipo de digiworld.</p>`);
}

function forgot(err, ok) {
  if (ok) {
    return authShell('Revisa tu correo', `
   <div class="state">
    <span class="state-ic ok">${ic('correo', 32)}</span>
    <h1 class="auth-title">Revisa tu correo</h1>
    <p class="auth-sub" style="margin-top:0">${esc(ok)} El enlace vence en 1 hora.</p>
    <a class="btn btn-dark btn-block" href="/panel/login" style="margin-top:12px">Volver a ingresar</a>
    <p class="auth-alt" style="align-self:stretch">¿No te llegó? Revisa la carpeta de spam o <a class="link" href="/panel/forgot">pide otro enlace</a>.</p>
   </div>`);
  }
  return authShell('Recuperar contraseña', `
  <h1 class="auth-title">Recupera tu contraseña</h1>
  <p class="auth-sub">Escribe tu correo y te enviamos un enlace para crear una nueva.</p>
  ${alertBox('err', err)}
  <form class="auth-form" method="post" action="/panel/forgot" data-busy="Enviando…">
   <div class="field"><label for="email">Correo</label>
    <input class="input" id="email" type="email" name="email" required autofocus autocomplete="username" inputmode="email" placeholder="nombre@empresa.com"></div>
   ${submitBtn('Enviar enlace')}
  </form>
  <p class="auth-alt"><a class="link" href="/panel/login">Volver a ingresar</a></p>`);
}

function reset(token, err) {
  if (!token) {
    return authShell('Enlace no válido', `
   <div class="state">
    <span class="state-ic">${ic('alerta', 32)}</span>
    <h1 class="auth-title">Este enlace no sirve</h1>
    <p class="auth-sub" style="margin-top:0">Le falta información o ya se usó. Pide uno nuevo y sigue los pasos del correo.</p>
    <a class="btn btn-primary btn-block" href="/panel/forgot" style="margin-top:12px">Pedir un enlace nuevo</a>
   </div>`);
  }
  return authShell('Nueva contraseña', `
  <h1 class="auth-title">Crea una nueva contraseña</h1>
  <p class="auth-sub">Usa al menos 10 caracteres. Mejor si mezclas mayúsculas, números y símbolos.</p>
  ${alertBox('err', err)}
  <form class="auth-form" method="post" action="/panel/reset" data-busy="Guardando…">
   <input type="hidden" name="token" value="${esc(token)}">
   ${pwField({ id: 'password', name: 'password', label: 'Nueva contraseña', autocomplete: 'new-password', minlength: 10, extra: 'autofocus aria-describedby="pw-meter-label"',
     after: '<div class="meter" data-meter="password" style="margin-top:6px"><i></i></div><p class="hint" id="pw-meter-label" data-meter-label>Mínimo 10 caracteres</p>' })}
   ${pwField({ id: 'password2', name: 'password2', label: 'Repítela', autocomplete: 'new-password', minlength: 10,
     after: `<p class="hint warn" data-mismatch hidden role="alert">${ic('alerta', 16)}Las contraseñas no coinciden.</p>` })}
   ${submitBtn('Guardar contraseña')}
  </form>`);
}

function resetDone() {
  return authShell('Contraseña actualizada', `
  <div class="state">
   <span class="state-ic ok">${ic('listo', 32)}</span>
   <h1 class="auth-title">¡Listo! Ya puedes entrar</h1>
   <p class="auth-sub" style="margin-top:0">Tu contraseña quedó actualizada.</p>
   <a class="btn btn-primary btn-block" href="/panel/login" style="margin-top:12px">Ir a ingresar</a>
  </div>`);
}

// ── tablero ────────────────────────────────────────────────────────────────
function groupLabel(d, now) {
  if (!d) return 'Sin fecha';
  const k = dayKey(d);
  if (k === dayKey(now)) return 'Hoy';
  if (k === dayKey(new Date(now.getTime() - 864e5))) return 'Ayer';
  if (now - d < 7 * 864e5) return 'Esta semana';
  return cap(fmt(d, { month: 'long', year: 'numeric' }));
}

function meetingCard(m) {
  const x = meetingInfo(m);
  const icon = { summary: ['', 'chispa-ia'], processing: ['wait', 'reloj'], nosummary: ['mute', 'informe'], silent: ['mute', 'nota-voz'] }[x.state];
  const badges = [{
    summary: `<span class="badge ai">${ic('chispa-ia', 14)}Resumen</span>`,
    processing: `<span class="badge hot">${ic('reloj', 14)}Resumen en proceso</span>`,
    nosummary: '<span class="badge">Sin resumen</span>',
    silent: '<span class="badge">Sin voz detectada</span>',
  }[x.state]];
  if (m.hasVideo) badges.push(`<span class="badge">${ic('video', 14)}Video</span>`);
  if (x.total) badges.push(x.pending
    ? `<span class="badge hot">${ic('tareas', 14)}${x.pending} pendiente${x.pending === 1 ? '' : 's'}</span>`
    : `<span class="badge ok">${ic('listo', 14)}Accionables al día</span>`);
  const meta = [x.d ? `${shortDate(x.d)} · ${timeOf(x.d)}` : '', x.words ? `≈${nf.format(x.words)} palabras` : ''].filter(Boolean).join(' · ');
  const search = [x.title, x.d ? longDate(x.d) : '', x.d ? timeOf(x.d) : ''].join(' ').toLowerCase();
  return `<li class="mrow" data-q="${esc(search)}" data-summary="${x.hasSummary ? 1 : 0}" data-video="${m.hasVideo ? 1 : 0}" data-pending="${x.pending}">
   <a class="mcard" href="/panel/r/${encodeURIComponent(m.botId)}">
    <span class="mic ${icon[0]}">${ic(icon[1], 26)}</span>
    <span class="mbody"><span class="mtitle">${esc(x.title)}</span><span class="mmeta">${esc(meta)}</span><span class="mbadges">${badges.join('')}</span></span>
    <span class="mgo">${ic('flecha', 20)}</span>
   </a></li>`;
}

// ── unir el notetaker a una reunión ────────────────────────────────────────
function shortUrl(url) {
  try { const u = new URL(url); const t = u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/$/, ''); return t.length > 52 ? t.slice(0, 51) + '…' : t; }
  catch (_) { return ''; }
}
function agoLabel(d, now = Date.now()) {
  const m = Math.round((now - d.getTime()) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  return h < 24 ? `hace ${h} h` : shortDate(d);
}
function whenLabel(d, now = new Date()) {
  const k = dayKey(d);
  const day = k === dayKey(now) ? 'hoy' : k === dayKey(new Date(now.getTime() + 864e5)) ? 'mañana'
    : fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  return `${day}, ${timeOf(d)}`;
}
// Estado del bot para la sección «En curso» (a partir del status de Recall guardado por los webhooks).
function liveState(x, now = Date.now()) {
  const st = String(x.status || '').toLowerCase().replace(/^bot\./, '');
  const created = toDate(x.createdAt);
  const join = toDate(x.joinAt);
  const age = created ? now - created.getTime() : 0;
  if (x.hasTranscript) {
    const p = toDate(x.processedAt);
    return { key: 'ready', label: 'Lista', tone: 'ok', icon: 'listo', active: false, hide: !!p && now - p.getTime() > 20 * 60e3 };
  }
  if (x.failed) return { key: 'failed', label: x.ambiguous ? 'Recall no confirmó si el bot se creó' : 'No se pudo lanzar el bot', tone: 'err', icon: 'alerta', active: false, hide: age > 60 * 60e3 };
  if (/^(fatal|recording_permission_denied|failed|analysis_failed|media_expired)$/.test(st)) {
    const label = st === 'recording_permission_denied' ? 'No le dieron permiso para grabar' : 'No pudo entrar a la reunión';
    return { key: 'failed', label, tone: 'err', icon: 'alerta', active: false, hide: age > 2 * 3600e3 };
  }
  if (join && join.getTime() > now + 60e3 && /^(created|ready|scheduled|)$/.test(st)) {
    return { key: 'scheduled', label: `Programado · ${whenLabel(join, new Date(now))}`, tone: 'ai', icon: 'calendario', active: join.getTime() - now < 15 * 60e3, hide: false };
  }
  if (st === 'in_waiting_room') return { key: 'waiting', label: 'En sala de espera: admítelo en la reunión', tone: 'warn', icon: 'alerta', active: true, hide: false };
  if (st === 'in_call_recording' || st === 'recording_permission_allowed') return { key: 'rec', label: 'Grabando', tone: 'rec', icon: 'voz', active: true, hide: false };
  if (st === 'in_call_not_recording') return { key: 'incall', label: 'En la reunión, esperando para grabar', tone: 'ai', icon: 'videollamada', active: true, hide: false };
  if (/^(call_ended|done|recording_done|listo|analysis_done|procesando)$/.test(st)) {
    if (age > 3 * 3600e3) return { key: 'empty', label: 'Terminó sin transcripción', tone: 'mute', icon: 'info', active: false, hide: age > 6 * 3600e3 };
    return { key: 'processing', label: 'Procesando la transcripción y el resumen', tone: 'ai', icon: 'reloj', active: true, hide: false };
  }
  if (age > 2 * 3600e3) return { key: 'stale', label: 'Sin noticias del bot', tone: 'mute', icon: 'info', active: false, hide: age > 6 * 3600e3 };
  return { key: 'joining', label: 'Entrando a la reunión…', tone: 'accent', icon: 'videollamada', active: true, hide: false };
}
const LIVE_ORDER = { waiting: 0, rec: 1, incall: 2, joining: 3, processing: 4, scheduled: 5, ready: 6, failed: 7, stale: 8, empty: 9 };
function liveItem(x, s) {
  const created = toDate(x.createdAt);
  const ref = s.key === 'ready' ? (toDate(x.processedAt) || created) : created;
  const meta = s.key === 'scheduled' || !ref ? '' : agoLabel(ref);
  const url = x.url ? shortUrl(x.url) : '';
  return `<li class="live-item tone-${s.tone}${s.key === 'joining' ? ' pulse' : ''}" data-state="${s.key}">
   <span class="live-ic">${ic(s.icon, 22)}</span>
   <span class="live-body">
    <span class="live-title">${esc(x.platform || 'Reunión')}${url ? `<span class="live-url">${esc(url)}</span>` : ''}</span>
    <span class="live-status">${s.key === 'rec' ? '<i class="rec-dot" aria-hidden="true"></i>' : ''}${esc(s.label)}${meta ? `<span class="live-ago">${esc(meta)}</span>` : ''}</span>
   </span>${s.key === 'ready' && x.botId ? `<a class="btn btn-ghost btn-sm" href="/panel/r/${encodeURIComponent(x.botId)}">Ver reunión</a>` : ''}
  </li>`;
}
function liveIsActive(x) { return liveState(x).active; }
function liveSection(items) {
  const now = Date.now();
  const rows = (Array.isArray(items) ? items : []).map((x) => ({ x, s: liveState(x, now) })).filter((r) => !r.s.hide)
    .sort((a, b) => (LIVE_ORDER[a.s.key] - LIVE_ORDER[b.s.key])
      || (a.s.key === 'scheduled' ? (toDate(a.x.joinAt) - toDate(b.x.joinAt)) : (toDate(b.x.createdAt) - toDate(a.x.createdAt))));
  const active = rows.filter((r) => r.s.active).length;
  return `<section class="live" data-live data-active="${active}" aria-label="Reuniones en curso"${rows.length ? '' : ' hidden'}>
   <h2 class="group">En curso</h2>
   <ul class="live-list">${rows.map((r) => liveItem(r.x, r.s)).join('')}</ul>
  </section>`;
}
function joinCard() {
  return `<section class="card join" id="unir" aria-labelledby="h-join">
   <div class="join-head">
    <span class="join-digi" aria-hidden="true">${DIGI.escucha}</span>
    <div><h2 class="join-title" id="h-join">Suma a Notas IA a una reunión</h2>
     <p class="join-sub">Pega el link de Google Meet, Zoom, Teams o Webex. El notetaker entra, graba y te deja aquí la transcripción, el resumen y los accionables.</p></div>
   </div>
   <form class="join-form" data-join novalidate>
    <div class="join-row">
     <div class="join-input">${ic('videollamada', 20)}<label class="sr-only" for="join-url">Link de la reunión</label>
      <input class="input" id="join-url" name="meeting_url" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://meet.google.com/abc-defg-hij" aria-describedby="join-msg"></div>
     <button class="btn btn-primary" type="submit"><span class="spin" aria-hidden="true"></span><span class="btn-label">Unir ahora</span></button>
    </div>
    <div class="join-when" role="radiogroup" aria-label="Cuándo entra el bot">
     <label class="seg"><input type="radio" name="when" value="now" checked><span>Ahora</span></label>
     <label class="seg"><input type="radio" name="when" value="later"><span>Programar</span></label>
     <input class="input join-at" type="datetime-local" name="join_at" aria-label="Fecha y hora en que entra el bot" hidden>
    </div>
    <p class="hint join-msg" id="join-msg" data-join-msg role="status" aria-live="polite"></p>
   </form>
  </section>`;
}
const JOIN_JS = String.raw`<script>
(function(){
 var f=document.querySelector('[data-join]');if(!f)return;
 var url=f.querySelector('#join-url'),at=f.querySelector('.join-at'),msg=f.querySelector('[data-join-msg]'),btn=f.querySelector('[type=submit]'),lab=btn.querySelector('.btn-label');
 var HOSTS=/(^|\.)(meet\.google\.com|zoom\.us|zoom\.com|zoomgov\.com|teams\.microsoft\.com|teams\.live\.com|webex\.com|goto\.com|gotomeeting\.com|gotomeet\.me)$/i;
 function say(t,k){msg.textContent=t||'';msg.className='hint join-msg'+(k?' '+k:'');}
 function when(){var r=f.querySelector('input[name=when]:checked');return r?r.value:'now';}
 function pad(n){return (n<10?'0':'')+n;}
 function local(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());}
 function sync(){var later=when()==='later';at.hidden=!later;lab.textContent=later?'Programar':'Unir ahora';at.min=local(new Date());
  if(later&&!at.value){var d=new Date(Date.now()+30*60000);d.setMinutes(d.getMinutes()<30?30:60,0,0);at.value=local(d);}}
 f.querySelectorAll('input[name=when]').forEach(function(r){r.addEventListener('change',function(){sync();if(when()==='later')at.focus();});});
 function valid(v){var m=String(v||'').match(/https?:\/\/[^\s<>"']+/i),s=m?m[0]:String(v||'').trim();if(!/^https?:\/\//i.test(s))s='https://'+s;
  try{var u=new URL(s);return HOSTS.test(u.hostname)&&u.pathname.length>1;}catch(e){return false;}}
 url.addEventListener('input',function(){if(/\berr\b/.test(msg.className))say('');});
 f.addEventListener('submit',function(e){e.preventDefault();if(btn.disabled)return;
  var v=url.value.trim();
  if(!v){say('Pega el link de la reunión.','err');url.focus();return;}
  if(!valid(v)){say('Ese link no parece de Google Meet, Zoom, Teams o Webex.','err');url.focus();return;}
  var body={meeting_url:v};
  if(when()==='later'){var d=at.value?new Date(at.value):null;
   if(!d||isNaN(d)){say('Elige la fecha y la hora.','err');at.focus();return;}
   if(d.getTime()<Date.now()-60000){say('Esa hora ya pasó.','err');at.focus();return;}
   body.join_at=d.toISOString();}
  btn.disabled=true;btn.classList.add('is-busy');say('');
  fetch('/panel/api/bots',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
   .then(function(r){if(r.redirected||r.status===401){var x=new Error('auth');x.auth=1;throw x;}return r.json();})
   .then(function(j){if(!j||!j.ok){say((j&&j.error)||'No se pudo lanzar el bot. Intenta de nuevo.','err');if(window.dwLive)window.dwLive();return;}
    if(j.duplicate)say('Notas IA ya va en camino a esa reunión.','ok');
    else if(j.scheduled){say('Listo: Notas IA quedó programado.','ok');dwToast('Bot programado');}
    else{say('Listo: Notas IA va en camino. Si hay sala de espera, admítelo.','ok');dwToast('Notas IA va en camino');}
    url.value='';if(window.dwLive)window.dwLive();})
   .catch(function(x){if(x&&x.auth){say('Tu sesión expiró. Vuelve a ingresar.','err');setTimeout(function(){location.href='/panel/login';},1600);}
    else say('No se pudo conectar con el panel. Intenta de nuevo.','err');})
   .then(function(){btn.disabled=false;btn.classList.remove('is-busy');});
 });
 sync();
})();
(function(){
 var box=document.querySelector('[data-live]');if(!box)return;
 var t=null,busy=false;
 function next(){clearTimeout(t);if(+box.dataset.active>0&&!document.hidden)t=setTimeout(load,8000);}
 function load(){if(busy)return;busy=true;
  fetch('/panel/api/live',{headers:{accept:'application/json'}})
   .then(function(r){if(r.status===401){box.dataset.active='0';throw 0;}if(!r.ok)throw 0;return r.json();})
   .then(function(j){var tmp=document.createElement('div');tmp.innerHTML=j.html;var nb=tmp.firstElementChild;if(!nb)return;
    if(box.innerHTML!==nb.innerHTML)box.innerHTML=nb.innerHTML;box.dataset.active=nb.dataset.active;box.hidden=nb.hasAttribute('hidden');})
   .catch(function(){}).then(function(){busy=false;next();});}
 window.dwLive=load;
 document.addEventListener('visibilitychange',function(){if(!document.hidden&&+box.dataset.active>0)load();});
 next();
})();
</script>`;

function dashboard(user, meetings, live) {
  const list = Array.isArray(meetings) ? meetings : [];
  const infos = list.map(meetingInfo);
  const n = { all: list.length, summary: infos.filter((x) => x.hasSummary).length, video: list.filter((m) => m.hasVideo).length, pending: infos.reduce((a, x) => a + x.pending, 0), withPending: infos.filter((x) => x.pending).length };
  const words = infos.reduce((a, x) => a + x.words, 0);
  const now = new Date();
  let groups = '';
  let cur = null;
  for (const m of list) {
    const g = groupLabel(toDate(m.at), now);
    if (g !== cur) { if (cur !== null) groups += '</ul></section>'; groups += `<section class="mgroup"><h2 class="group">${esc(g)}</h2><ul class="mlist">`; cur = g; }
    groups += meetingCard(m);
  }
  if (cur !== null) groups += '</ul></section>';

  const body = list.length ? `
  <div class="page">
   <section class="hello"><div><p class="eyebrow">Reuniones</p><h1 class="h1">Hola, ${esc(firstName(user))}<span class="hi-digi" aria-hidden="true">${DIGI.hola}</span></h1>
    <p class="lead">Tus reuniones grabadas, transcritas y resumidas con IA. Abre una para ver el video, el resumen y los accionables.</p></div></section>
   ${joinCard()}
   ${liveSection(live)}
   <section class="stats" aria-label="Resumen de tus reuniones">
    <div class="stat">${ic('videollamada', 24)}<b>${nf.format(n.all)}</b><span>reuniones</span></div>
    <div class="stat">${ic('chispa-ia', 24)}<b>${nf.format(n.summary)}</b><span>con resumen</span></div>
    <div class="stat ${n.pending ? 'hot' : ''}">${ic('tareas', 24)}<b>${nf.format(n.pending)}</b><span>accionables pendientes</span></div>
    <div class="stat">${ic('nota-voz', 24)}<b>${nf.format(words)}</b><span>palabras transcritas</span></div>
   </section>
   <section class="toolbar" aria-label="Buscar y filtrar">
    <label class="search">${ic('buscar', 20)}<span class="sr-only">Buscar reuniones</span>
     <input class="input" type="search" placeholder="Buscar por tema o fecha" data-search autocomplete="off"></label>
    <div class="filters" role="group" aria-label="Filtrar reuniones">
     <button type="button" class="fchip" data-filter="all" aria-pressed="true">Todas <span>${n.all}</span></button>
     <button type="button" class="fchip" data-filter="summary" aria-pressed="false">Con resumen <span>${n.summary}</span></button>
     <button type="button" class="fchip" data-filter="video" aria-pressed="false">Con video <span>${n.video}</span></button>
     ${n.withPending ? `<button type="button" class="fchip" data-filter="pending" aria-pressed="false">Con pendientes <span>${n.withPending}</span></button>` : ''}
    </div>
   </section>
   <div class="results" aria-live="polite">${groups}</div>
   <div class="card empty" data-noresults hidden>${DIGI.escucha}<h2>No encontramos esa reunión</h2><p>Prueba con otra palabra o quita los filtros.</p>
    <button type="button" class="btn btn-ghost btn-sm" data-clear>Ver todas</button></div>
  </div>` : `
  <div class="page">
   <section class="hello"><div><p class="eyebrow">Reuniones</p><h1 class="h1">Hola, ${esc(firstName(user))}<span class="hi-digi" aria-hidden="true">${DIGI.hola}</span></h1></div></section>
   ${joinCard()}
   ${liveSection(live)}
   <div class="card empty">${DIGI.listo}
    <h2>Aún no hay reuniones</h2>
    <p>Pega arriba el link de tu próxima reunión. Cuando Notas IA la grabe, aquí vas a ver el video, la transcripción por hablante, el resumen con IA y los accionables.</p>
   </div>
  </div>`;

  const js = list.length ? `<script>
(function(){
 var q=document.querySelector('[data-search]'),chips=[].slice.call(document.querySelectorAll('.fchip')),rows=[].slice.call(document.querySelectorAll('.mrow')),none=document.querySelector('[data-noresults]'),f='all';
 function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');}
 function apply(){var t=norm(q.value.trim()),shown=0;rows.forEach(function(r){var ok=(!t||norm(r.dataset.q).indexOf(t)>-1)&&(f==='all'||(f==='summary'&&r.dataset.summary==='1')||(f==='video'&&r.dataset.video==='1')||(f==='pending'&&+r.dataset.pending>0));r.hidden=!ok;if(ok)shown++;});
  document.querySelectorAll('.mgroup').forEach(function(g){g.hidden=!g.querySelector('.mrow:not([hidden])');});none.hidden=shown>0;}
 q.addEventListener('input',apply);
 chips.forEach(function(c){c.addEventListener('click',function(){f=c.dataset.filter;chips.forEach(function(x){x.setAttribute('aria-pressed',x===c);});apply();});});
 document.querySelector('[data-clear]').addEventListener('click',function(){q.value='';f='all';chips.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.filter==='all');});apply();q.focus();});
 document.addEventListener('keydown',function(e){if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus();}});
})();
</script>` : '';
  return shell({ title: 'Mis reuniones', body, user, scripts: js + JOIN_JS });
}

// ── detalle de una reunión ─────────────────────────────────────────────────
function summaryBlock(x) {
  const s = x.s;
  if (s.unavailable) {
    const why = s.reason && !/^resumen no disponible$/i.test(s.reason) ? `<br><small>${esc(cap(s.reason))}</small>` : '';
    return `<div class="soft">${DIGI.ups}<p><b>El resumen no está disponible para esta reunión.</b>${why}</p></div>`;
  }
  const topic = s.topic ? `<div class="topic">${ic('chispa-ia', 22)}<div><b>Tema</b><p>${inlineMd(s.topic)}</p></div></div>` : '';
  const secs = s.sections.map((sec) => `<div class="ssec">
    ${sec.title ? `<h3>${ic(sectionIcon(sec.title), 20)}${esc(sec.title)}</h3>` : ''}
    ${sec.paras.map((p) => `<p>${inlineMd(p)}</p>`).join('')}
    ${sec.items.length ? `<ul>${sec.items.map((i) => `<li>${inlineMd(i)}</li>`).join('')}</ul>` : ''}
   </div>`).join('');
  return topic + secs;
}

function actionsBlock(m) {
  const acts = Array.isArray(m.actions) ? m.actions : [];
  if (!acts.length) return `<div class="soft">${ic('tareas', 24)}<p>No se detectaron accionables en esta reunión.</p></div>`;
  const done = acts.filter((a) => a.done).length;
  const items = acts.map((a) => {
    const d = toDate(a.doneAt);
    return `<li><button type="button" class="todo" role="checkbox" aria-checked="${a.done ? 'true' : 'false'}" data-id="${esc(a.id)}">
     <span class="tick" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
     <span class="todo-txt"><span class="todo-t">${esc(a.text)}</span><span class="todo-when" ${a.done ? '' : 'hidden'}>${d ? `Hecho · ${esc(shortDate(d))}` : 'Hecho'}</span></span>
    </button></li>`;
  }).join('');
  return `<div class="progress"><div class="progress-row"><span data-progress-label>${done} de ${acts.length} hechos</span><span data-progress-pct>${Math.round((done / acts.length) * 100)}%</span></div>
   <div class="bar" role="progressbar" aria-label="Accionables hechos" aria-valuemin="0" aria-valuemax="${acts.length}" aria-valuenow="${done}"><i style="width:${(done / acts.length) * 100}%"></i></div></div>
   <ul class="todos">${items}</ul>`;
}

function transcriptBlock(tx) {
  if (!tx.turns.length) return `<div class="soft">${ic('nota-voz', 24)}<p>No hay transcripción para esta reunión.</p></div>`;
  const idx = (sp) => (tx.speakers.indexOf(sp) % 4) + 1;
  const turns = tx.turns.map((t) => {
    const k = t.speaker ? idx(t.speaker) : 1;
    return `<div class="turn t${k}">${t.speaker ? `<span class="av c${k}" aria-hidden="true">${esc(initials(t.speaker))}</span>` : '<span></span>'}
     <div>${t.speaker ? `<span class="spk">${esc(t.speaker)}</span>` : ''}<p class="tt">${esc(t.text)}</p></div></div>`;
  }).join('');
  const long = tx.turns.length > 8 || tx.turns.reduce((a, t) => a + t.text.length, 0) > 2400;
  return `<div class="tx-tools">
    <label class="search">${ic('buscar', 20)}<span class="sr-only">Buscar en la transcripción</span><input class="input" type="search" placeholder="Buscar en la transcripción" data-tx-search autocomplete="off"></label>
    <span class="tx-count" data-tx-count aria-live="polite"></span>
   </div>
   <div class="tx ${long ? 'clip' : ''}" data-tx>${turns}</div>
   ${long ? '<div class="more"><button type="button" class="btn btn-ghost btn-sm" data-tx-more aria-expanded="false">Ver transcripción completa</button></div>' : ''}`;
}

function meetingDetail(user, m) {
  const x = meetingInfo(m);
  const tx = parseTranscript(m.transcript);
  const acts = Array.isArray(m.actions) ? m.actions : [];
  const done = acts.filter((a) => a.done).length;
  const chips = [];
  if (x.d) chips.push(`<span class="badge">${ic('reloj', 14)}${esc(timeOf(x.d))}</span>`);
  if (x.words) chips.push(`<span class="badge">${ic('nota-voz', 14)}≈${nf.format(x.words)} palabras</span>`);
  if (tx.speakers.length) chips.push(`<span class="badge">${ic('equipo', 14)}${tx.speakers.length} participante${tx.speakers.length === 1 ? '' : 's'}</span>`);
  if (x.hasSummary) chips.push(`<span class="badge ai">${ic('chispa-ia', 14)}Resumen con IA</span>`);
  const legend = tx.speakers.length ? `<div class="legend">${tx.speakers.map((sp, i) => `<span class="who"><i class="c${(i % 4) + 1}">${esc(initials(sp))}</i>${esc(sp)}</span>`).join('')}</div>` : '';
  const fileDate = x.d ? fmt(x.d, { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-') : 'reunion';

  const body = `<div class="page">
  <nav class="crumbs" aria-label="Ruta"><a href="/panel">${ic('flecha', 18, 'flip')}Mis reuniones</a></nav>
  <header class="dhead">
   <div class="dhead-txt">
    <p class="eyebrow">${x.d ? esc(longDate(x.d)) : 'Reunión'}</p>
    <h1 class="h1">${esc(x.title)}</h1>
    <div class="dmeta">${chips.join('')}</div>
   </div>
   <div class="dtools">
    ${x.hasSummary ? `<button type="button" class="btn btn-ghost btn-sm" data-copy aria-label="Copiar resumen">${ic('copiar', 18)}<span>Copiar resumen</span></button>` : ''}
    ${tx.turns.length ? `<button type="button" class="btn btn-ghost btn-sm" data-download aria-label="Descargar transcripción">${ic('descargar', 18)}<span>Transcripción .txt</span></button>` : ''}
    <button type="button" class="btn btn-ghost btn-sm" data-print aria-label="Imprimir o guardar en PDF">${ic('informe', 18)}<span>Imprimir</span></button>
   </div>
  </header>
  <nav class="tabs" aria-label="Secciones de la reunión">
   <a href="#resumen" data-tab>${ic('chispa-ia', 16)}Resumen</a>
   <a href="#accionables" data-tab class="tab-acc">${ic('tareas', 16)}Accionables${acts.length ? ` <span data-tab-count>${done}/${acts.length}</span>` : ''}</a>
   <a href="#transcripcion" data-tab>${ic('nota-voz', 16)}Transcripción</a>
  </nav>
  <div class="dgrid">
   <section class="d-video" aria-label="Video de la reunión">
    ${m.hasVideo
      ? `<div class="player"><video controls preload="metadata" playsinline src="/panel/media/${encodeURIComponent(m.botId)}/video.mp4"></video></div>`
      : `<div class="player novideo">${ic('video', 28)}<p>El video de esta reunión aún no está disponible.</p></div>`}
   </section>
   <section id="resumen" class="card box d-summary" aria-labelledby="h-resumen">
    <div class="box-head"><h2 class="box-title" id="h-resumen">${ic('chispa-ia', 24)}Resumen e insights</h2></div>
    ${summaryBlock(x)}
   </section>
   <aside id="accionables" class="card box d-actions" aria-labelledby="h-acc">
    <div class="box-head"><h2 class="box-title" id="h-acc">${ic('tareas', 24)}Accionables</h2></div>
    ${actionsBlock(m)}
   </aside>
   <section id="transcripcion" class="card box d-transcript" aria-labelledby="h-tx">
    <div class="box-head"><h2 class="box-title" id="h-tx">${ic('nota-voz', 24)}Transcripción</h2>${legend}</div>
    ${transcriptBlock(tx)}
   </section>
  </div>
 </div>
 <script type="application/json" id="meeting-data">${jsonScript({ botId: m.botId, summary: summaryPlain(m.summary), transcript: tx.turns.map((t) => (t.speaker ? `${t.speaker}: ` : '') + t.text).join('\n\n'), file: `reunion-${fileDate}.txt` })}</script>`;

  const js = `<script>
(function(){
 var data=JSON.parse(document.getElementById('meeting-data').textContent);
 // Accionables: marcar y desmarcar (se guarda en el servidor; si falla, se revierte).
 var todos=[].slice.call(document.querySelectorAll('.todo'));
 function progress(){var n=todos.length,d=todos.filter(function(t){return t.getAttribute('aria-checked')==='true';}).length;if(!n)return;
  var l=document.querySelector('[data-progress-label]'),p=document.querySelector('[data-progress-pct]'),b=document.querySelector('.bar'),c=document.querySelector('[data-tab-count]');
  l.textContent=d+' de '+n+' hechos';p.textContent=Math.round(d/n*100)+'%';b.querySelector('i').style.width=(d/n*100)+'%';b.setAttribute('aria-valuenow',d);if(c)c.textContent=d+'/'+n;}
 function setTodo(t,on){t.setAttribute('aria-checked',on);var w=t.querySelector('.todo-when');w.hidden=!on;if(on){w.textContent='Hecho · hoy';}progress();}
 todos.forEach(function(t){t.addEventListener('click',function(){var on=t.getAttribute('aria-checked')!=='true';setTodo(t,on);t.classList.remove('pop');void t.offsetWidth;if(on)t.classList.add('pop');
  fetch('/panel/api/action',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({botId:data.botId,actionId:t.dataset.id,done:on})})
   .then(function(r){if(r.redirected||r.status===401){var e=new Error('auth');e.auth=1;throw e;}return r.json();}).then(function(j){if(!j||!j.ok)throw 0;dwToast(on?'Marcado como hecho':'Marcado como pendiente');})
   .catch(function(e){setTodo(t,!on);if(e&&e.auth){dwToast('Tu sesión expiró. Vuelve a ingresar.');setTimeout(function(){location.href='/panel/login';},1600);}else dwToast('No se pudo guardar. Intenta de nuevo.');});});});
 // Copiar, descargar e imprimir.
 var cp=document.querySelector('[data-copy]');if(cp)cp.addEventListener('click',function(){navigator.clipboard.writeText(data.summary).then(function(){dwToast('Resumen copiado');},function(){dwToast('No se pudo copiar');});});
 var dl=document.querySelector('[data-download]');if(dl)dl.addEventListener('click',function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data.transcript],{type:'text/plain;charset=utf-8'}));a.download=data.file;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);});
 var pr=document.querySelector('[data-print]');if(pr)pr.addEventListener('click',function(){window.print();});
 // Transcripción: ver completa y buscar.
 var tx=document.querySelector('[data-tx]'),more=document.querySelector('[data-tx-more]');
 function open(){if(tx&&tx.classList.contains('clip')){tx.classList.remove('clip');if(more){more.parentNode.hidden=true;more.setAttribute('aria-expanded','true');}}}
 if(more)more.addEventListener('click',open);
 var q=document.querySelector('[data-tx-search]'),count=document.querySelector('[data-tx-count]'),ps=[].slice.call(document.querySelectorAll('.tt')),marks=[],cur=-1;
 ps.forEach(function(p){p._t=p.textContent;});
 function escR(s){return s.replace(/[.*+?^\${}()|[\\]\\\\]/g,'\\\\$&');}
 function escH(s){return s.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
 function find(){var t=q.value.trim();marks=[];cur=-1;
  ps.forEach(function(p){if(!t){p.textContent=p._t;return;}p.innerHTML=escH(p._t).replace(new RegExp(escR(escH(t)),'gi'),function(m){return '<mark>'+m+'</mark>';});});
  if(!t){count.textContent='';return;}open();marks=[].slice.call(document.querySelectorAll('[data-tx] mark'));count.textContent=marks.length?marks.length+(marks.length===1?' resultado':' resultados'):'Sin resultados';if(marks.length)next();}
 function next(){if(!marks.length)return;if(cur>-1)marks[cur].classList.remove('cur');cur=(cur+1)%marks.length;marks[cur].classList.add('cur');marks[cur].scrollIntoView({block:'center',behavior:'smooth'});}
 if(q){var h;q.addEventListener('input',function(){clearTimeout(h);h=setTimeout(find,180);});q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();next();}});}
 // Pestañas: resalta la sección visible.
 var tabs=[].slice.call(document.querySelectorAll('[data-tab]'));
 var bar=document.querySelector('.tabs'),tick=false;
 function spy(){tick=false;var line=(bar?bar.getBoundingClientRect().bottom:0)+48,on=null;
  tabs.forEach(function(a){if(!a.offsetParent)return;var el=document.querySelector(a.getAttribute('href'));if(el&&el.getBoundingClientRect().top<=line)on=a;});
  if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4){var vis=tabs.filter(function(a){return a.offsetParent;});on=vis[vis.length-1]||on;}
  tabs.forEach(function(a){a.classList.toggle('on',a===on);if(a===on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});}
 window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(spy);}},{passive:true});window.addEventListener('resize',spy);spy();
})();
</script>`;
  return shell({ title: x.title, body, user, scripts: js });
}

function notFound(user) {
  const body = `<div class="page"><div class="card empty">${DIGI.ups}
   <h2>No encontramos esta reunión</h2>
   <p>Puede que el enlace esté incompleto o que la reunión todavía se esté procesando.</p>
   <a class="btn btn-dark" href="/panel">${ic('flecha', 18, 'flip')}Volver a mis reuniones</a>
  </div></div>`;
  return shell({ title: 'Reunión no encontrada', body, user });
}

function changePassword(user, err, ok) {
  const inner = ok
    ? `<div class="state">
    <span class="state-ic ok">${ic('seguridad', 32)}</span>
    <h1 class="auth-title">Contraseña cambiada</h1>
    <p class="auth-sub" style="margin-top:0">Listo. Cerramos las demás sesiones abiertas; esta sigue activa.</p>
    <a class="btn btn-dark btn-block" href="/panel" style="margin-top:12px">Volver a mis reuniones</a>
   </div>`
    : `<h1 class="auth-title">Cambia tu contraseña</h1>
  <p class="auth-sub">Usa al menos 10 caracteres. Al guardarla se cierran las demás sesiones abiertas.</p>
  ${alertBox('err', err)}
  <form class="auth-form" method="post" action="/panel/password" data-busy="Guardando…">
   ${pwField({ id: 'current', name: 'current', label: 'Contraseña actual', autocomplete: 'current-password', extra: 'autofocus' })}
   ${pwField({ id: 'password', name: 'password', label: 'Nueva contraseña', autocomplete: 'new-password', minlength: 10, extra: 'aria-describedby="pw-meter-label"',
     after: '<div class="meter" data-meter="password" style="margin-top:6px"><i></i></div><p class="hint" id="pw-meter-label" data-meter-label>Mínimo 10 caracteres</p>' })}
   ${pwField({ id: 'password2', name: 'password2', label: 'Repítela', autocomplete: 'new-password', minlength: 10,
     after: `<p class="hint warn" data-mismatch hidden role="alert">${ic('alerta', 16)}Las contraseñas no coinciden.</p>` })}
   ${submitBtn('Guardar contraseña')}
  </form>`;
  const body = `<div class="page">
  <nav class="crumbs" aria-label="Ruta"><a href="/panel">${ic('flecha', 18, 'flip')}Mis reuniones</a></nav>
  <div class="card pw-card">${inner}</div>
 </div>`;
  return shell({ title: 'Cambiar contraseña', body, user, scripts: AUTH_JS });
}

function serverError(user) {
  const body = `<div class="page"><div class="card empty">${DIGI.ups}
   <h2>No pudimos cargar esta página</h2>
   <p>Tuvimos un problema para leer tus reuniones. Intenta de nuevo en un momento.</p>
   <button type="button" class="btn btn-dark" onclick="location.reload()">Reintentar</button>
  </div></div>`;
  return shell({ title: 'Algo salió mal', body, user });
}

module.exports = { login, forgot, reset, resetDone, dashboard, meetingDetail, notFound, serverError, liveSection, liveIsActive, changePassword };
