"auto";

threads.start(function () {
    if (!requestScreenCapture()) {
        console.error("截图授权失败");
        return;
    }
    sleep(500);

    const img = captureScreen();
    if (!img) {
        console.error("captureScreen 返回 null");
        return;
    }

    const outPath = files.join(files.getSdcardPath(), "Pictures", "alipay_probe.png");
    files.ensureDir(outPath);
    // 不传质量参数，避开 PNG quantization 插件提示
    const saved = images.save(img, outPath, "png");
    console.log("帧尺寸:", img.getWidth() + "x" + img.getHeight(), "| 保存:", saved, "| 路径:", outPath);

    // 测一次无 ROI 找图（把模板路径换成你 images/ 下的真实文件名）
    const tplPath = files.join(files.cwd(), "images", "test.png");
    if (files.exists(tplPath)) {
        const tpl = images.read(tplPath);
        if (tpl) {
            const pt = images.findImage(img, tpl, { threshold: 0.7 });
            console.log("无 ROI 找图结果:", pt ? `${pt.x},${pt.y}` : "null");
            tpl.recycle();
        }
    } else {
        console.log("未找到测试模板:", tplPath);
    }

    // 测一次 OCR（若当前 AutoJs6 环境支持）
    try {
        if (typeof ocr !== "undefined" && ocr.mlkit && typeof ocr.mlkit.detect === "function") {
            const res = ocr.mlkit.detect(img);
            const texts = Array.isArray(res) ? res.map(item => item.text).filter(Boolean) : [];
            console.log("OCR 识别条数:", texts.length, texts.slice(0, 8).join(" | "));
        }
    } catch (e) {
        console.error("OCR 异常:", e);
    }

    img.recycle();
});