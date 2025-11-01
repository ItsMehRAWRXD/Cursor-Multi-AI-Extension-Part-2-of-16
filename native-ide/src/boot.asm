; NASM x86-64 entry point for portable IDE
section .text
global _start

_start:
    ; Set up stack
    mov rsp, stack_top
    
    ; Clear registers for clean state
    xor rax, rax
    xor rbx, rbx
    xor rcx, rcx
    xor rdx, rdx
    
    ; Call C main function
    call ide_main
    
    ; Exit syscall (Linux x86-64)
    mov rax, 60        ; sys_exit
    mov rdi, 0         ; exit status
    syscall

section .bss
    resb 8192          ; 8KB stack space
stack_top: