%Programme 02 - Convolution circulaire
clear all
close all
clc
n=0:9;
x=ones(1,10);
g=0.7.^n;
% 1-  Calcul de la convolution Circulaire
% Dans la convolution circulaire, il faut que
% les deux séquences, x et y, soient de même taille
gg=fliplr(g);
for k=0:length(x); % Ici nous pouvons utiliser length(x) ou length(g)
    if k==0;
        h=gg;
        y(k+1)=sum(x.*gg);
    else
        h=[gg(end-(k-1):end) gg(1:end-k)];
        y(k)=sum(x.*h);
    end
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
% 1-  Calcul de la convolution circulaire par
% la méthode de la FFT
% Ici, nous n'ajoutons pas des zéros dans les deux séquences
% 1- Calculer directement la DFT de chaque séquence
fx=fft(x);
fg=fft(g);
% Calculer le produit des deux DFTs
fxg=fx.*fg;
% Calculer le reél de la FFT inverse de fxg
y1=real(ifft(fxg));
% représenter sur la figure 2 le résultat
figure (3)
hold on
stem(y1,'rs:')
