%% TP1 : Signaux discrets
% Traitement du signal - IIA 3, INSAT
% Youssef El Mhamdi, IIA 3/1 - projet Nyquist
%
% Énoncé : photos du fascicule, transcrites mot à mot (source [TS-photo]).
% Numérotation : parties 1.1, 1.2 et 1.3 ; cellule 1.2.3 = partie 1.2, question 3.
% Les lignes "@param" sont réglables (curseurs du site).
clear; close all; clc;

%% 1.1.1 Signal cosinus de période 5 (cos, plot, xlabel, title)
% Un cosinus de période T1 s'écrit cos(2*pi*t/T1) : il reprend la même valeur
% chaque fois que t augmente de T1.
dt = 0.01;                      % pas de temps de l'énoncé (t = 0:0.01:30)
tfin = 30;                      % @param tfin [s] 10..120/5 durée observée (30 s dans l'énoncé)
T1 = 5;                         % @param T1 [s] 1..10/1 période du cosinus (5 dans l'énoncé)
t = 0:dt:tfin;
x1 = cos(2*pi*t/T1);
figure('Name', '1.1.1 - Cosinus');
plot(t, x1); grid on;
xlabel('t (s)'); ylabel('x_1(t)'); title(sprintf('x_1(t) = cos(2\\pi t / %g), période %g s', T1, T1));

%% 1.1.2 Signal carré de période 3 (sign, axis)
% sign(sin(2*pi*t/T2)) vaut +1 sur la première demi-période et -1 sur la
% seconde : c'est un carré de période T2 et d'amplitude 1.
% Aux instants de transition (t multiple de T2/2), sin vaut 0 aux arrondis
% près : sign donne 0 en t = 0, puis +1 ou -1 selon le signe de l'arrondi.
T2 = 3;                         % @param T2 [s] 1..10/1 période du carré (3 dans l'énoncé)
x2 = sign(sin(2*pi*t/T2));
transition = abs(sin(2*pi*t/T2)) < 1e-9;   % instants où sign est indéterminé
nb_transitions = sum(transition)
figure('Name', '1.1.2 - Carré');
plot(t, x2); grid on; axis([0 tfin -1.5 1.5]);
xlabel('t (s)'); ylabel('x_2(t)'); title(sprintf('x_2(t) = sign(sin(2\\pi t / %g)), période %g s', T2, T2));

%% 1.1.3 Somme des deux signaux : période = PPCM des deux périodes
% x3 = x1 + x2 se répète après P si P est à la fois un multiple de T1 et de
% T2 : la plus petite période commune est le PPCM (5 et 3 : 15 s).
% Vérification numérique : on cherche le plus petit décalage P (multiple de
% dt) tel que x3(t + P) = x3(t) partout, hors des instants de transition du
% carré. On ne teste que P <= tfin/2, pour voir la période au moins deux fois.
x3 = x1 + x2;
P_ppcm = lcm(T1, T2)
P_mesuree = NaN;                % reste NaN si tfin est trop court
for i = 1:floor((numel(t) - 1)/2)
    if ecart_decalage(x3, transition, i) < 1e-9
        P_mesuree = i*dt;
        break
    end
end
P_mesuree
ecart_T1 = ecart_decalage(x3, transition, round(T1/dt))   % T1 seul n'est pas une période de x3
ecart_T2 = ecart_decalage(x3, transition, round(T2/dt))   % T2 non plus
figure('Name', '1.1.3 - Somme');
plot(t, x3); grid on;
xlabel('t (s)'); ylabel('x_3(t)'); title(sprintf('x_3 = x_1 + x_2, période PPCM(%g, %g) = %g s', T1, T2, P_ppcm));

%% 1.1.4 Les trois courbes dans la même fenêtre (subplot)
figure('Name', '1.1.4 - Les trois signaux');
subplot(3, 1, 1); plot(t, x1); grid on; ylabel('x_1(t)'); title(sprintf('Cosinus, période %g s', T1));
subplot(3, 1, 2); plot(t, x2); grid on; axis([0 tfin -1.5 1.5]); ylabel('x_2(t)'); title(sprintf('Carré, période %g s', T2));
subplot(3, 1, 3); plot(t, x3); grid on; ylabel('x_3(t)'); xlabel('t (s)'); title(sprintf('Somme, période %g s', P_ppcm));

%% 1.2.1 Signal sinusoïdal x(t) : T0 = 1 ms, tmax = 20 ms, pas de 20 µs
% L'énoncé dit « signal sinusoïdal » sans dire sinus ou cosinus (errata
% E-TS1) : x(t) = sin(2*pi*f0*t + phi), avec phi réglable (0 par défaut).
T0 = 1e-3;
f0 = 1/T0
tmax = 20e-3;
dt_c = 20e-6;                   % pas du signal « continu » (50 points par période)
phi_pi = 0;                     % @param phi_pi 0..2/0.05 phase phi en multiples de pi (errata E-TS1)
phi = phi_pi*pi;
t_c = 0:dt_c:tmax;
x_c = sin(2*pi*f0*t_c + phi);
figure('Name', '1.2 - Échantillonnage');
subplot(5, 1, 1); plot(t_c*1e3, x_c); grid on; ylabel('x(t)'); title('x(t), T_0 = 1 ms');

%% 1.2.2 Échantillonnage à fe = 4 kHz, 2 kHz, 1.1 kHz et 0.9 kHz
% x[n] = x(n/fe) = sin(2*pi*f0*n/fe + phi), pour n/fe <= tmax.
fe_liste = [4000 2000 1100 900];   % @param fe_liste [Hz]
n_liste = cell(1, numel(fe_liste));
xn_liste = cell(1, numel(fe_liste));
for k = 1:numel(fe_liste)
    n = 0:floor(tmax*fe_liste(k) + 1e-9);
    n_liste{k} = n;
    xn_liste{k} = sin(2*pi*f0*n/fe_liste(k) + phi);
    subplot(5, 1, k + 1); stem(n/fe_liste(k)*1e3, xn_liste{k}, 'filled', 'MarkerSize', 3); grid on;
    ylabel(sprintf('f_e = %g Hz', fe_liste(k)));
end
xlabel('t (ms)');
nb_echantillons = cellfun(@numel, xn_liste)

%% 1.2.3 Spectres des signaux échantillonnés (freqz)
% freqz(x, 1, nfft, fe) calcule X(f) = sum_n x[n] e^{-j 2 pi f n / fe} sur
% nfft fréquences de 0 à fe/2 : le spectre de la suite x[n].
nfft = 512;                     % @param nfft 64..4096/64 nombre de points de freqz
f_liste = cell(1, numel(fe_liste));
module_liste = cell(1, numel(fe_liste));
figure('Name', '1.2.3 - Spectres');
for k = 1:numel(fe_liste)
    [H, f] = freqz(xn_liste{k}, 1, nfft, fe_liste(k));
    f_liste{k} = f(:).';
    module_liste{k} = abs(H(:)).';
    subplot(4, 1, k); plot(f_liste{k}, module_liste{k}); grid on;
    ylabel(sprintf('|X|, f_e = %g Hz', fe_liste(k)));
end
xlabel('f (Hz)');

%% 1.2.4 Observer et conclure : fréquence vue pour chaque fe
% Échantillonner à fe ne distingue pas f0 de f0 - k fe : la fréquence vue est
% f_vue = |f0 - fe*round(f0/fe)|, entre 0 et fe/2.
%  - 4 kHz > 2 f0 : pas de repliement, f_vue = f0 = 1 kHz ;
%  - 2 kHz = 2 f0 : cas limite, f_vue = fe/2. Avec phi = 0, x[n] = sin(pi n) = 0 :
%    tous les échantillons sont nuls ; avec phi = pi/2, x[n] = +/-1 (errata E-TS1) ;
%  - 1.1 kHz et 0.9 kHz < 2 f0 : repliement, f_vue = |f0 - fe| = 100 Hz.
% Conclusion : il faut fe > 2 f0 (Shannon) ; fe = 2 f0 ne suffit pas.
f_vue = abs(f0 - fe_liste.*round(f0./fe_liste))
f_pic = NaN(size(fe_liste));    % fréquence du maximum de |X(f)| (NaN : signal nul)
amplitude_max = zeros(size(fe_liste));
for k = 1:numel(fe_liste)
    [amplitude_max(k), i_pic] = max(module_liste{k});
    if amplitude_max(k) > 1e-9
        f_pic(k) = f_liste{k}(i_pic);
    end
end
amplitude_max
f_pic
% Une autre fréquence d'échantillonnage, pour vérifier la règle :
fe_essai = 1500;                % @param fe_essai [Hz] 500..6000/50 fréquence d'échantillonnage à essayer
f_vue_essai = abs(f0 - fe_essai*round(f0/fe_essai))
n_essai = 0:floor(tmax*fe_essai + 1e-9);
xn_essai = sin(2*pi*f0*n_essai/fe_essai + phi);
[H_essai, f_essai] = freqz(xn_essai, 1, nfft, fe_essai);
f_essai = f_essai(:).';
module_essai = abs(H_essai(:)).';

%% 1.3.1 Signal sinusoïdal x(t) : T0 = 1 ms, tmax = 20 ms, pas de 20 µs
phi13_pi = 0;                   % @param phi13_pi 0..2/0.05 phase en multiples de pi (partie 1.3)
phi13 = phi13_pi*pi;
x13_c = sin(2*pi*f0*t_c + phi13);
figure('Name', '1.3 - Quantification');
subplot(3, 1, 1); plot(t_c*1e3, x13_c); grid on; ylabel('x(t)'); title('x(t)');

%% 1.3.2 Fréquence de Nyquist fe de ce signal
% Le symbole est flou sur la photo ; c'est le même que le « fe » de 1.2
% (lecture probable, errata E-TS2). Le fascicule appelle donc « fréquence de
% Nyquist » la plus petite fréquence d'échantillonnage sans repliement :
% fe = 2 f0 = 2 kHz. (Au sens usuel, la fréquence de Nyquist est fe/2.)
fe_nyquist = 2*f0

%% 1.3.3 Échantillonnage à la fréquence 2 x fe
fe13 = 2*fe_nyquist
n13 = 0:floor(tmax*fe13 + 1e-9);
x13 = sin(2*pi*f0*n13/fe13 + phi13);
% Avec fe13 = 4 f0, un sinus ne prend que quelques valeurs (0, 1, 0, -1 si phi = 0).
valeurs_distinctes = numel(unique(round(x13*1e9)))
subplot(3, 1, 2); stem(n13/fe13*1e3, x13, 'filled', 'MarkerSize', 3); grid on; ylabel('x[n]');

%% 1.3.4 Quantification linéaire à N = 64 et 256 niveaux
% Quantificateur à N niveaux sur [-A, A] (amplitude A = 1, non donnée) : pas
% q = 2A/N, niveaux au milieu de chaque intervalle (-A + q/2 ... A - q/2).
% « Sans bruit de saturation » : |x| <= A, aucun échantillon ne déborde.
A = 1;
N_liste = [64 256];             % @param N_liste niveaux
q_liste = 2*A./N_liste
x13q = zeros(numel(N_liste), numel(x13));
for k = 1:numel(N_liste)
    x13q(k, :) = quantifier(x13, A, N_liste(k));
end
subplot(3, 1, 3); stairs(n13/fe13*1e3, x13q(1, :)); grid on; ylabel('x_q[n]'); xlabel('t (ms)');

%% 1.3.5 Rapport signal-à-bruit de quantification : pratique et théorique
% Théorie : erreur répartie uniformément sur [-q/2, q/2] (puissance q^2/12),
% sinus pleine échelle (puissance A^2/2) : RSB = 6.02 b + 1.76 dB, b = log2(N).
% Pratique : RSB = 10 log10(sum x^2 / sum e^2), e = x_q - x.
b_liste = log2(N_liste)
rsb_theorique = 6.02*b_liste + 1.76
rsb_pratique = zeros(size(N_liste));
for k = 1:numel(N_liste)
    rsb_pratique(k) = rsb(x13, x13q(k, :));
end
rsb_pratique
ecart_rsb = rsb_pratique - rsb_theorique
% Pourquoi l'écart : à fe = 4 f0 il n'y a que valeurs_distinctes valeurs. Avec
% phi = 0 (0, 1, -1), chaque erreur vaut +/-q/2 : sa puissance est q^2/4 et
% non q^2/12, d'où RSB = 6.02 b - 3.01 dB, 4.77 dB sous la formule. La formule
% suppose des échantillons qui balaient toutes les phases du sinus.
% Où elle marche : sur le signal « continu » (pas de 20 µs), ou avec un
% rapport fe/f0 non entier observé plus longtemps (fe_test pendant 1 s).
rsb_continu = zeros(size(N_liste));
for k = 1:numel(N_liste)
    rsb_continu(k) = rsb(x13_c, quantifier(x13_c, A, N_liste(k)));
end
rsb_continu
fe_test = 4410;                 % @param fe_test [Hz] 1000..10000/10 fe non multiple de f0
n_test = 0:floor(1*fe_test + 1e-9);
x_test = sin(2*pi*f0*n_test/fe_test + phi13);
rsb_fe_test = zeros(size(N_liste));
for k = 1:numel(N_liste)
    rsb_fe_test(k) = rsb(x_test, quantifier(x_test, A, N_liste(k)));
end
rsb_fe_test
% Un autre nombre de niveaux, et le RSB en fonction du nombre de bits :
N_essai = 16;                   % @param N_essai {4, 8, 16, 32, 128, 512, 1024} nombre de niveaux à essayer
rsb_essai = [rsb(x13, quantifier(x13, A, N_essai)), rsb(x13_c, quantifier(x13_c, A, N_essai)), rsb(x_test, quantifier(x_test, A, N_essai))]
rsb_theorique_essai = 6.02*log2(N_essai) + 1.76
b_courbe = 2:12;
rsb_courbe = zeros(3, numel(b_courbe));
for i = 1:numel(b_courbe)
    Ni = 2^b_courbe(i);
    rsb_courbe(:, i) = [rsb(x13, quantifier(x13, A, Ni)); rsb(x13_c, quantifier(x13_c, A, Ni)); rsb(x_test, quantifier(x_test, A, Ni))];
end
figure('Name', '1.3.5 - RSB');
plot(b_courbe, 6.02*b_courbe + 1.76, 'k--', b_courbe, rsb_courbe, 'o-'); grid on;
xlabel('b = log_2 N (bits)'); ylabel('RSB (dB)');
legend('théorie 6.02 b + 1.76', 'f_e = 4 f_0', 'pas de 20 µs', sprintf('f_e = %g Hz, 1 s', fe_test), 'Location', 'northwest');

%% Fonctions locales (doivent rester à la fin du script)
function e = ecart_decalage(x, exclus, i)
% Plus grand écart |x(t + i dt) - x(t)|, hors des instants exclus.
    ok = ~exclus(1:end-i) & ~exclus(1+i:end);
    e = max(abs(x(1+i:end) - x(1:end-i)) .* ok);
end

function xq = quantifier(x, A, N)
% Quantificateur linéaire à N niveaux sur [-A, A] (milieux des intervalles).
    q = 2*A/N;
    xq = q*(floor(x/q) + 0.5);
    xq = min(max(xq, -A + q/2), A - q/2);
end

function r = rsb(x, xq)
% Rapport signal-à-bruit de quantification, en dB.
    r = 10*log10(sum(x.^2)/sum((xq - x).^2));
end
