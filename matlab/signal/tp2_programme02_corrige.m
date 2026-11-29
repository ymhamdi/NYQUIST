%Programme 02 - Convolution circulaire (version corrigée, errata E-TS14)
clear all
close all
clc
n=0:9;
x=ones(1,10);
g=0.7.^n;
% 1-  Calcul de la convolution Circulaire
% Dans la convolution circulaire, il faut que
% les deux séquences, x et g, soient de même taille
gg=fliplr(g);
for k=0:length(x)-1; % N valeurs : y(k+1) = y(m) pour m = k
        h=[gg(end-k:end) gg(1:end-k-1)]; % gg décalé de k+1 : h(n+1) = g(<k-n>_N)
        y(k+1)=sum(x.*h);
        figure (1)
        subplot 211
        stem(h,'ro')
        hold on
        stem(x,'k*')
        hold off
        subplot 212
        stem(y)
        pause
end
figure (2)
stem(y,'ko-')
% 2-  Calcul de la convolution circulaire par
% la méthode de la FFT
% Ici, nous n'ajoutons pas des zéros dans les deux séquences
% 1- Calculer directement la DFT de chaque séquence
fx=fft(x);
fg=fft(g);
% Calculer le produit des deux DFTs
fxg=fx.*fg;
% Calculer le réel de la FFT inverse de fxg
y1=real(ifft(fxg));
% représenter sur la figure 2 le résultat
figure (2)
hold on
stem(y1,'rs:')
