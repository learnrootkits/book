obj-m += rklings.o
rklings-y := main.o state.o proc.o

all:
	make -C /lib/modules/$(shell uname -r)/build M=$(CURDIR) modules
