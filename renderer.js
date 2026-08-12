const textInput = document.getElementById('textInput');
const intervalInput = document.getElementById('intervalInput');
const sendOnceBtn = document.getElementById('sendOnceBtn');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const statusChip = document.getElementById('statusChip');
const presetBtns = document.querySelectorAll('.preset-btn');

let isRunning = false;

// 预置按钮点击事件
presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    textInput.value = btn.dataset.text;
  });
});

// 立即发送一次
sendOnceBtn.addEventListener('click', async () => {
  const text = textInput.value.trim();

  if (!text) {
    alert('请输入要发送的文字内容');
    return;
  }

  sendOnceBtn.disabled = true;
  statusChip.textContent = '正在发送...';
  statusChip.style.background = '#F0E3D0';

  try {
    const result = await window.electronAPI.sendText(text);
    if (result.success) {
      statusChip.textContent = '发送成功';
      statusChip.style.background = '#F0E3D0';
    } else {
      statusChip.textContent = '发送失败';
      statusChip.style.background = '#E2D9C8';
      alert('发送失败: ' + result.error);
    }
  } catch (error) {
    statusChip.textContent = '发送失败';
    statusChip.style.background = '#E2D9C8';
    alert('发送失败: ' + error.message);
  }

  setTimeout(() => {
    sendOnceBtn.disabled = false;
    if (!isRunning) {
      statusChip.textContent = '就绪';
      statusChip.style.background = '#F0E3D0';
    }
  }, 1000);
});

// 开始定时发送
startBtn.addEventListener('click', async () => {
  const text = textInput.value.trim();
  const interval = parseInt(intervalInput.value);

  if (!text) {
    alert('请输入要发送的文字内容');
    return;
  }

  if (!interval || interval < 1) {
    alert('请输入有效的发送间隔（至少1秒）');
    return;
  }

  try {
    const result = await window.electronAPI.startTimer(text, interval);
    if (result.success) {
      isRunning = true;
      startBtn.disabled = true;
      stopBtn.disabled = false;
      sendOnceBtn.disabled = true;
      textInput.disabled = true;
      intervalInput.disabled = true;

      statusChip.textContent = `定时发送中 · 间隔 ${interval}秒`;
      statusChip.style.background = '#C8853F';
      statusChip.style.color = '#FFFFFF';
    }
  } catch (error) {
    alert('启动失败: ' + error.message);
  }
});

// 停止定时发送
stopBtn.addEventListener('click', async () => {
  try {
    await window.electronAPI.stopTimer();
    isRunning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    sendOnceBtn.disabled = false;
    textInput.disabled = false;
    intervalInput.disabled = false;

    statusChip.textContent = '已停止';
    statusChip.style.background = '#F0E3D0';
    statusChip.style.color = '#C8853F';

    setTimeout(() => {
      statusChip.textContent = '就绪';
    }, 2000);
  } catch (error) {
    alert('停止失败: ' + error.message);
  }
});