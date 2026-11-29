%% TP2 : Convolution des signaux numériques
% Traitement du signal - IIA 3, INSAT
% Youssef El Mhamdi, IIA 3/1 - projet Nyquist
%
% Énoncé : photos du fascicule, transcrites mot à mot (source [TS-photo]).
% Numérotation : A.1 ... A.6 (produit de convolution normal), B.1 ... B.4 et
% B.6 (convolution circulaire ; il n'y a pas de B.5 dans le fascicule).
% Les programmes 01 et 02 du fascicule sont dans des fichiers à part, tels
% qu'imprimés et corrigés : tp2_programme01_fascicule.m, tp2_programme01_corrige.m,
% tp2_programme02_fascicule.m, tp2_programme02_corrige.m (errata E-TS13, E-TS14).
% Les routines de ce script (conv_directe, conv_fft, conv_circulaire,
% conv_circulaire_fft) sont à la fin du fichier.
% Les lignes "@param" sont réglables (curseurs du site).
clear; close all; clc;

%% A.1 Routine de convolution discrète (retournement par fliplr)
% y(n) = sum_m x(m) g(n - m) : on retourne g (fliplr), on le fait glisser
% le long de x (complété par des zéros) et on somme les produits terme à
% terme. Voir conv_directe à la fin du script. Vérification sur un exemple :
y_test = conv_directe([1 2 3], [1 1 1])
ecart_test = max(abs(y_test - conv([1 2 3], [1 1 1])))

%% A.2 Convolution de x(n) = 1 (0 <= n <= N-1) et g(n) = 0.7^n (0 <= n <= M-1)
N = 10;                         % @param N 2..30/1 longueur de x (N = 10 dans l'énoncé)
M = 20;                         % @param M 2..60/1 longueur de g (M = 2N dans l'énoncé)
x = ones(1, N);
g = 0.7.^(0:M-1);
y = conv_directe(x, g);
n_y = 0:numel(y)-1;
% y(n) = somme des g(k) pour k de max(0, n-N+1) à min(n, M-1) : la somme
% monte tant que x recouvre de plus en plus de g, puis redescend.
figure('Name', 'A.2 - x * g');
subplot(3, 1, 1); stem(0:N-1, x, 'filled'); grid on; ylabel('x(n)');
subplot(3, 1, 2); stem(0:M-1, g, 'filled'); grid on; ylabel('g(n)');
subplot(3, 1, 3); stem(n_y, y, 'filled'); grid on; ylabel('y(n)'); xlabel('n');

%% A.3 Longueur de y(n) = x(n) * g(n) : M + N - 1
% y(n) n'est non nul que si les supports [0, N-1] et [n-M+1, n] se
% recouvrent : n va de 0 à N + M - 2, soit N + M - 1 valeurs.
longueur_y = numel(y)
longueur_attendue = M + N - 1

%% A.4 Convolution linéaire par la fft
% Le produit de deux TFD de longueur L donne une convolution CIRCULAIRE de
% longueur L. Elle n'est égale à la convolution linéaire que si L >= N + M - 1 :
% on complète x et g par des zéros jusqu'à L = N + M - 1 (conv_fft).
y_fft = conv_fft(x, g);
ecart_fft = max(abs(y_fft - y))
% Sans ces zéros (L = max(N, M)), la fin de y se replie sur son début :
L_court = max(N, M);
y_sans_zeros = real(ifft(fft(x, L_court) .* fft(g, L_court)));
ecart_sans_zeros = max(abs(y_sans_zeros - y(1:L_court)))

%% A.5 Convolution analytique de f(n) = exp(0.1n) et h(n) = exp(-0.1n)
% Errata E-TS12 : f est écrit « 0 <= n <= M-1 » mais marqué N = 3 ; on lit
% f de longueur N = 3 et h de longueur M = 2N = 6.
% y(n) = sum_k e^{0.1k} e^{-0.1(n-k)} = e^{-0.1n} sum_k (e^{0.2})^k, pour k de
% k1 = max(0, n-M+1) à k2 = min(n, N-1) : une somme géométrique,
% sum_{k=k1}^{k2} r^k = (r^k1 - r^(k2+1))/(1 - r) avec r = e^{0.2}.
Nf = 3;                         % @param Nf 1..10/1 longueur de f (N = 3 dans l'énoncé)
Mh = 6;                         % @param Mh 1..20/1 longueur de h (M = 2N dans l'énoncé)
a5 = 0.1;
r = exp(2*a5);
n5 = 0:Nf+Mh-2;
k1 = max(0, n5 - Mh + 1);
k2 = min(n5, Nf - 1);
y_analytique = exp(-a5*n5) .* (r.^k1 - r.^(k2 + 1))/(1 - r)

%% A.6 Partie A pour f(n) et h(n)
f = exp(a5*(0:Nf-1));
h = exp(-a5*(0:Mh-1));
y_fh = conv_directe(f, h)
longueur_fh = numel(y_fh)
ecart_analytique = max(abs(y_fh - y_analytique))
y_fh_fft = conv_fft(f, h);
ecart_fh_fft = max(abs(y_fh_fft - y_fh))
figure('Name', 'A.6 - f * h');
stem(0:longueur_fh-1, y_fh, 'filled'); hold on; plot(n5, y_analytique, 'o'); hold off; grid on;
xlabel('n'); legend('conv\_directe', 'formule'); title('f(n) * h(n)');

%% B.1 Convolution circulaire de x(n) = 1 et g(n) = 0.7^n, M = N = 10
% y(m) = sum_{n=0}^{N-1} x(n) g(<m - n>_N), m = 0 ... N-1.
% x vaut 1 sur toute la période : quand n parcourt 0 ... N-1, <m - n>_N
% parcourt aussi tous les indices 0 ... N-1. Chaque y(m) additionne donc
% tous les g : y(m) = sum g = (1 - 0.7^N)/(1 - 0.7), le même pour tout m.
Nc = 10;                        % @param Nc 2..30/1 longueur commune N = M (10 dans l'énoncé)
xc = ones(1, Nc);
gc = 0.7.^(0:Nc-1);
yc = conv_circulaire(xc, gc)
somme_g = (1 - 0.7^Nc)/(1 - 0.7)
ecart_somme = max(abs(yc - somme_g))
figure('Name', 'B.1 - convolution circulaire');
stem(0:Nc-1, yc, 'filled'); grid on; xlabel('m'); ylabel('y(m)');

%% B.2 Convolution circulaire par la fft (sans ajout de zéros)
% Le produit des TFD de longueur N donne exactement la convolution circulaire.
yc_fft = conv_circulaire_fft(xc, gc);
ecart_circ_fft = max(abs(yc_fft - yc))
% C'est la convolution linéaire repliée modulo N : y_lin(n) + y_lin(n + N).
y_lin = conv(xc, gc);
y_replie = y_lin(1:Nc);
y_replie(1:Nc-1) = y_replie(1:Nc-1) + y_lin(Nc+1:end);
ecart_repliement = max(abs(y_replie - yc))

%% B.3 Longueur du signal résultant : N
longueur_yc = numel(yc)

%% B.4 Convolution circulaire analytique de f(n) = exp(0.1n) et h(n) = exp(-0.1n), N = 3
% y(m) = sum_n e^{0.1n} e^{-0.1<m-n>_N}. Pour n <= m, <m-n>_N = m - n ; pour
% n > m, <m-n>_N = m - n + N. Avec r = e^{0.2} :
% y(m) = e^{-0.1m} [ sum_{n=0}^{m} r^n + e^{-0.1N} sum_{n=m+1}^{N-1} r^n ].
Nb = 3;                         % @param Nb 2..10/1 longueur commune (N = 3 dans l'énoncé)
m4 = 0:Nb-1;
yb_analytique = exp(-a5*m4) .* ((1 - r.^(m4 + 1)) + exp(-a5*Nb)*(r.^(m4 + 1) - r^Nb))/(1 - r)

%% B.6 Partie B pour f(n) et h(n)
fb = exp(a5*(0:Nb-1));
hb = exp(-a5*(0:Nb-1));
yb = conv_circulaire(fb, hb)
longueur_yb = numel(yb)
ecart_b_analytique = max(abs(yb - yb_analytique))
yb_fft = conv_circulaire_fft(fb, hb);
ecart_b_fft = max(abs(yb_fft - yb))

%% Routines (doivent rester à la fin du script)
function y = conv_directe(x, g)
% Convolution linéaire y(n) = sum_m x(m) g(n - m), n = 0 ... N + M - 2 :
% g retourné (fliplr) glisse le long de x complété par M - 1 zéros de chaque
% côté. Version corrigée du programme 01 du fascicule (N + M - 1 valeurs).
    N = numel(x);
    M = numel(g);
    gr = fliplr(g);
    xz = [zeros(1, M - 1) x zeros(1, M - 1)];
    y = zeros(1, N + M - 1);
    for n = 0:N+M-2
        y(n + 1) = sum(xz(n + 1:n + M) .* gr);
    end
end

function y = conv_fft(x, g)
% Convolution linéaire par la fft : zéros jusqu'à L = N + M - 1.
    L = numel(x) + numel(g) - 1;
    y = real(ifft(fft(x, L) .* fft(g, L)));
end

function y = conv_circulaire(x, g)
% Convolution circulaire y(m) = sum_n x(n) g(<m - n>_N), m = 0 ... N-1
% (x et g de même longueur N). Version corrigée du programme 02 du fascicule.
    N = numel(x);
    y = zeros(1, N);
    for m = 0:N-1
        y(m + 1) = sum(x .* g(mod(m - (0:N-1), N) + 1));
    end
end

function y = conv_circulaire_fft(x, g)
% Convolution circulaire par la fft, sans ajout de zéros.
    y = real(ifft(fft(x) .* fft(g)));
end
