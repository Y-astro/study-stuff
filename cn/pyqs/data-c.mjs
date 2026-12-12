import {paper} from './data-a.mjs';
paper('may24-set2','Jan–May 2024 · paper B','UE22CS252B','57–61',\`
1.a§6§57§isp§Discuss structure/components of Internet as network of networks and types of ISPs.
1.b§6§57§cookie§Role of cookies maintaining session state over stateless HTTP; privacy concerns.
1.c§7§57§tls§Explain TLS in HTTPS, handshake establishing secure connection and roles of public/private keys.
1.d§6§58§delay§1500-byte packet, 10 Mbps link, 15 km, propagation speed 2×10^8 m/s. Calculate transmission, propagation and total delay.§Transmission=12000/10^7=1.2 ms; propagation=15000/(2×10^8)=.075 ms; total=1.275 ms.
2.a§6§58§p2p§Challenges in file distribution; CS versus P2P efficiency, scalability and bandwidth utilization.
2.b§7§58§dns§DNS necessity, resolution process and distributed hierarchical database.
2.c§6§58§socket§Explain transport-layer multiplexing/demultiplexing and efficient communication for multiple apps on host.
2.d§6§59§udp§Explain UDP checksum calculation, data integrity and limitations.
3.a§5§59§reno§Describe TCP additive increase and multiplicative decrease, stability and efficiency.
3.b§10§59§reno§Compare Tahoe and Reno: Tahoe AIMD and reactions to timeout/triple duplicate ACKs; diagram cwnd. Reno improvements and fast recovery sequence; diagram Reno cwnd over time.
3.c§5§60§nat§Discuss NAT implementation and effects on local and global Internet connectivity.
3.d§5§60§subnet§Explain CIDR and how it improves IP allocation versus classful addressing.
4.a§6§60§arp§ARP resolution steps and utilization/maintenance of ARP tables.
4.b§6§60§csma§Ethernet collision detection, CSMA/CD operation and handling collisions.
4.c§6§61§tunnel§IPv4-to-IPv6 transition and tunneling without simultaneous global upgrade.
4.d§7§61§switch§Switch operation in Ethernet, learning, forwarding and filtering by MAC.
\`);
paper('may24-legacy','Jan–May 2024 · legacy','UE21CS252B','62–68',\`
1.a§4§62§delay§Alice and Bob connected via router, actual transmission 20 Mbps; packet size 1000 bits. How long to enter network?§1000/(20×10^6)=50 μs, assuming sender link rate 20 Mbps as intended. End-to-end throughput alone does not prove sender serialization rate.
1.b§4§62§throughput§A,B direct link 5000 km, R=4 Mbps, propagation speed 2×10^8 m/s. Maximum bits in link?§dprop=5×10^6/(2×10^8)=.025 s. BDP=4×10^6×.025=100000 bits.
1.c§6§62§stack§Explain all Internet Protocol Stack layers with neat diagram.
1.d§6§63§throughput§Four server-client pairs; shared R=200 Mbps, Rs=70 Mbps, Rc=90 Mbps. Find per-flow throughput and shared link utilization.§min(70,200/4,90)=50 Mbps per pair; shared utilization=4×50/200=100%.§share200
2.a§4§63§http§Explain connection management in HTTP.
2.b§4§64§dns§Explain two DNS name resolution techniques with diagrams.
2.c§6§64§httpmsg§HTTP/1.0 404 Not Found; Date Mon, 20 Jul 2020 16:24:09 +0000; Server Apache/2.2.3 (CentOS); Content-Length 772; Connection Close; Content-type image/html. Answer version, document success, bytes, persistent?, type, server/version.§HTTP/1.0; no (404), response body 772 B; nonpersistent/close; type literally image/html (unusual/invalid conventional MIME, likely typo for text/html); Apache/2.2.3.
2.d§6§64§socket§pesuacademy and Medium browser tabs open TCP sockets, one local IP. How OS demultiplexes arriving TCP segment?
3.a§4§65§udp§UDP is unreliable: why does such a protocol exist? Justify.
3.b§4§65§handshake§With neat diagram describe TCP connection opening.
3.c§6§65§arq§Sender window 3, 10 frames, every fifth transmission lost but no ACKs; total transmissions with GBN, diagram.§Under immediate-ACK/window-fill model: 1,2,3,4,5×,6,7,5,6,7×,8,9,7,8,9×,10,9,10 =18. × lost. State retransmission timing assumptions.
3.d§6§66§reno§Given Tahoe/Reno congestion-window vs time graph, comment on congestion avoidance and slow start threshold for both.§Both grow exponentially 1→2→4→8→16 then linearly to 18. First loss: threshold 9; Reno resumes around 9, Tahoe resets to 1 then slow starts to threshold. Subsequent losses halve current flight/threshold (Reno ~14→7; Tahoe ~10→5) and Tahoe returns to 1. Graph is schematic.§cwnd24
4.a§4§66§ip§Explain IP header fields with neat diagram.
4.b§4§66§dhcp§Explain laptop obtaining host configuration from DHCP.
4.c§6§67§dv§Graph A–F: compute all distance vectors, C's next hop to E, E's next hop to B, justify using advertised vectors.§Order A B C D E F. A=(0,2,2,3,7,6); B=(2,0,4,5,6,4); C=(2,4,0,1,5,7); D=(3,5,1,0,4,6); E=(7,6,5,4,0,2); F=(6,4,7,6,2,0). C→D (1+4=5); E→F (2+4=6).§g3
4.d§6§67§tunnel§Topology A IPv6 → B dual-stack → C,D IPv4 → E dual-stack → F IPv6. Explain IPv6 tunneling and changing source/destination addresses at each hop.§A→B IPv6 A,F. B→C→D→E outer IPv4 B,E carrying unchanged inner IPv6 A,F. E strips outer, E→F IPv6 A,F. No per-router substitution of outer IP endpoints.§tunnel
5.a§4§67§crc§Data 1011010, generator x^4+x+1. Compute CRC; if receiver receives 10110101110 will it accept?§G=10011; remainder 1111; correct codeword 10110101111. Received differs in last bit, remainder 0001, reject.
5.b§4§68§switch§Differentiate switch and router.
5.c§6§68§arp§Given LAN A,B,C,D with IP and MAC table, explain how A sends to B using ARP; draw A's ARP table.§A broadcasts who has 137.196.7.14? B responds with 58-23-D7-FA-20-B0. A caches 137.196.7.14→58-23-D7-FA-20-B0; data frame source A 71-65-F7-2B-08-53, destination B. Other entries only if previously learned.§arplan
5.d§6§68§wifi§Laptop at campus sees SSIDs BEBLOC11 and BEBLOC10. Explain two scanning methods and how it associates.
\`);
paper('dec24','December 2024 · set 1','UE22CS252B','69–73',\`
1.a§6§69§layer§Why layering matters in TCP/IP; examples of simplified communication and troubleshooting.
1.b§6§69§throughput§A→B file path R1=1 Mbps, R2=5 Mbps, R3=500 kbps. Find throughput and transfer time for 6 million bytes; repeat R2 reduced to 2 Mbps.§Both cases bottleneck R3=500 kbps; 6×10^6×8/(500×10^3)=96 s. Ignore startup and propagation.
1.c§6§69§isp§Discuss Internet structure, network of networks and different types of ISPs.
1.d§7§70§switching§Compare circuit and packet switching, key differences.
2.a§10§70§dns§DNS necessity and resolution, distributed hierarchy with neat diagram.
2.b§8§70§udpcode§Explain UDP socket programming for server and client, key functions and example code.
2.c§7§71§socket§Transport multiplexing/demultiplexing in connection-oriented communication; source/destination port role and examples.
3.a§6§71§dijkstra§Given graph nodes 0–6: Dijkstra shortest path from 0 to all nodes, show all steps.§Settle 0(0),1(2),2(6),3(7),4(17),6(19),5(22). Paths 0-1,0-2,0-1-3,0-1-3-4,0-1-3-4-6,0-1-3-5. 5 via 4 costs 23, not 22.§g4
3.b§6§71§ip§Draw and explain IPv4 datagram format in detail.
3.c§8§72§arq§Compare GBN and SR: windows, retransmissions, ACK mechanisms, efficiency, receiver buffering and complexity.
3.d§5§72§crc§D(x)=1011010; G(x)=x^4+x+1. Find CRC and transmitted bits.§G=10011, padded 10110100000, remainder 1111, transmitted 10110101111.
4.a§8§72§csma§Ethernet collision detection and CSMA/CD operation; what happens when collision detected?
4.b§6§73§tunnel§IPv4-to-IPv6 transition including tunneling with neat diagram.
4.c§7§73§switch§Ethernet switches: learning, forwarding and filtering.
4.d§4§73§ipv6§Abbreviate 0000:0000:FFFF:0000:0000:0000:0000:0000; expand 0:1::.§0:0:ffff::; 0000:0001:0000:0000:0000:0000:0000:0000.
\`);
