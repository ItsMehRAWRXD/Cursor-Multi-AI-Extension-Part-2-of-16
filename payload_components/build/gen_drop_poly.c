#include <stdio.h>
#include <stdlib.h>

unsigned char poly_array[] = { 0x4D, 0x5A, 0x90, 0x00 };

void decode() {
    for(int i = 0; i < sizeof(poly_array); i++) {
        poly_array[i] ^= 0xAA;
    }
}

int main() {
    decode();
    decode();
    return 0;
}