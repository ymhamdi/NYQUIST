% Programme 01 - Convolution linéaire
clear all
close all
clc
n=0:20;
x=ones(1,10);
g=0.7.^n;
% 1-  Calcul de la convolution linéaire par la méthode simple
gg=fliplr(g);
rg=length(g);
rx=length(x);
g1=[gg zeros(1,rx)];
x1=[zeros(1,rg) x];
for k=0:rg+rx-1;
        h=[zeros(1,k+1) g1(1:end-k-1)];
        y(k+1)=sum(h.*x1);
        figure (1)
        subplot 211
        stem(h,'ro')
        hold on
        stem(x1,'k*')
        hold off
        subplot 212
        stem(y)
        pause
end
figure (2)
stem(y,'bo-')
% 1-  Calcul de la convolution linéaire par la méthode de la FFT
% Etape 1
% Ajouter des zéros à x et des zéros à y de façon à avoir
% deux nouvelles séquences de mêmes durées
g1=[g zeros(1,rx)];
x1=[x zeros(1,rg)];
% Calculer la DFT de chaque séquence
fx1=fft(x1);
fg1=fft(g1);
% Calculer le produit des deux DFTs
fx1g1=fx1.*fg1;
% Calculer le reél de la FFT inverse de fx1y1
y1=real(ifft(fx1g1));
% Représenter sur la figure 2 le résultat
figure (3)
hold on
stem(y1,'rs')
