    const ownerId = "7849712634";
    const token = "8221932778:AAF5Jml6FSF-CBl6gnKlTMBpbeR08cQXnWY";
    let botUserId = null;
    
    // Get bot user ID from token
    botUserId = parseInt(token.split(':')[0]);
    
    function checkPassword() {
      const password = document.getElementById('passwordInput').value;
      const correctPassword = "ZANDKAV";
      
      if (password.toUpperCase() === correctPassword) {
        document.getElementById('passwordScreen').style.display = 'none';
        document.getElementById('mainContent').style.display = 'inline-block';
      } else {
        alert('Password salah!');
      }
    }

    function openTab(tabName) {
      // Hide all tab contents
      const tabContents = document.getElementsByClassName('tab-content');
      for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
      }
      
      // Remove active class from all tab buttons
      const tabButtons = document.getElementsByClassName('tab-button');
      for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.remove('active');
      }
      
      // Show the selected tab content and mark button as active
      document.getElementById(tabName).classList.add('active');
      event.currentTarget.classList.add('active');
    }

    async function kirimBug() {
      const idTele = document.getElementById('idTele').value.trim();
      const jumlah = parseInt(document.getElementById('jumlahPesan').value);
      const status = document.getElementById('status');
      const errorMessage = document.getElementById('errorMessage');

      // Reset messages
      status.innerText = '';
      errorMessage.innerText = '';

      if (!idTele  isNaN(jumlah)  jumlah <= 0) {
        errorMessage.innerText = 'Isi ID Telegram dan jumlah pesan dengan benar!';
        return;
      }

      // Check if target is owner
      if (idTele === ownerId) {
        errorMessage.innerText = "❌ Error: Tidak bisa mengirim bug ke owner!";
        return;
      }

      const apiUrl = https://api.telegram.org/bot${token}/sendMessage;

      // Kirim pesan ke target
      for (let i = 0; i < jumlah; i++) {
        const data = {
          chat_id: idTele,
          text: 💥 Pesan BUG dari ZanDKav [${i + 1}]
        };

        try {
          await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          // Delay 300ms antara pesan untuk menghindari limit
          await new Promise(resolve => setTimeout(resolve, 300));
        } catch (error) {
          console.error("Gagal kirim:", error);
        }
      }

      // Kirim log ke owner
      const logData = {
        chat_id: ownerId,
        text: 📥 Website BUG digunakan!\nTarget: ${idTele}\nJumlah: ${jumlah}
      };

      fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logData)
      });

      // Tampilkan status
      status.innerText = "✅ Bug Sudah Terkirim";
    }

    async function getAllBotMessages(chatId) {
      try {
        const response = await fetch(https://api.telegram.org/bot${token}/getChatHistory?chat_id=${chatId});
        const data = await response.json();
        
        if (data.ok && data.result) {
          return data.result.messages.filter(msg => msg.from && msg.from.id === botUserId);
        }
        return [];
      } catch (error) {
        console.error("Error getting messages:", error);
        throw new Error("Gagal mengambil pesan");
      }
    }

    async function deleteMessage(chatId, messageId) {
      try {
        const response = await fetch(https://api.telegram.org/bot${token}/deleteMessage, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            message_id: messageId
          })
        });
        const data = await response.json();
        return data.ok;
      } catch (error) {
        console.error("Error deleting message:", error);
        return false;
      }
    }

    async function clearBug() {
      const idTele = document.getElementById('clearIdTele').value.trim();
      const clearStatus = document.getElementById('clearStatus');
      const progressBar = document.getElementById('progressBar');
      const progressContainer = document.getElementById('progressBarContainer');
      
      if (!idTele) {
        clearStatus.innerHTML = "<span style='color:red'>Masukkan ID Telegram target!</span>";
        return;
      }
      
      try {
        // Show progress bar
        progressContainer.style.display = 'block';
        progressBar.style.width = '0%';
        clearStatus.innerHTML = "🔍 Mencari pesan bot...";
        
        // Get all messages sent by the bot
        const messages = await getAllBotMessages(idTele);
        
        if (messages.length === 0) {
          progressContainer.style.display = 'none';
          clearStatus.innerHTML = "<span style='color:yellow'>Tidak ada pesan bot yang ditemukan</span>";
          return;
        }
        
        clearStatus.innerHTML = 🗑️ Menghapus ${messages.length} pesan...;
        
        let deletedCount = 0;
        for (const msg of messages) {
          try {
            const success = await deleteMessage(idTele, msg.message_id);
            if (success) deletedCount++;
            
            // Update progress
            const progress = Math.floor((deletedCount / messages.length) * 100);
            progressBar.style.width = ${progress}%;
            
            // Update status every 10 messages or last message
            if (deletedCount % 10 === 0 || deletedCount === messages.length) {
              clearStatus.innerHTML = 🗑️ Menghapus ${deletedCount}/${messages.length} pesan...;
            }
            
            // Delay to avoid API limits
            await new Promise(resolve => setTimeout(resolve, 300));
          } catch (err) {
            console.error(Gagal hapus pesan ${msg.message_id}:, err);
          }
        }
        
        // Final status
        progressBar.style.width = '100%';
        clearStatus.innerHTML = <span style='color:lime'>✅ Berhasil menghapus ${deletedCount} pesan</span>;
        
        // Kirim notifikasi ke owner
        const apiUrl = https://api.telegram.org/bot${token}/sendMessage;
        const logData = {
          chat_id: ownerId,
          text: 🧹 CLEAR BUG digunakan!\nTarget: ${idTele}\nPesan dihapus: ${deletedCount}
        };
        fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(logData)
        });
        
      } catch (error) {
        progressContainer.style.display = 'none';
        clearStatus.innerHTML = <span style='color:red'>❌ Error: ${error.message}</span>;
      } finally {
        // Hide progress bar after 5 seconds
        setTimeout(() => {
          progressContainer.style.display = 'none';
        }, 5000);
      }
    }

    // Allow pressing Enter in password field
    document.getElementById('passwordInput').addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        checkPassword();
      }
    });
