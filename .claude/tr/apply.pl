use strict; use utf8; use open qw(:std :utf8);
my ($pairs,$file)=@ARGV;
open my $p,'<:utf8',$pairs or die "pairs: $!";
my @P; while(<$p>){s/\r?\n$//; next unless /\t/; my($a,$b)=split /\t/,$_,2; push @P,[$a,$b];}
local $/; open my $f,'<:utf8',$file or die "file: $!"; my $s=<$f>; close $f;
for(@P){my($a,$b)=@$_; my $n=()=$s=~/\Q$a\E/g; print STDERR "MISS: $a\n" unless $n; $s=~s/\Q$a\E/$b/g;}
open $f,'>:utf8',$file or die; print $f $s; close $f;
