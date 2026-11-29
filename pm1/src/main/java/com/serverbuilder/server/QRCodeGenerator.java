package com.serverbuilder.server;

import com.google.zxing.*;
import com.google.zxing.qrcode.QRCodeWriter;
import javafx.scene.image.WritableImage;
import javafx.scene.paint.Color;

public final class QRCodeGenerator {
    private QRCodeGenerator() {}
    public static WritableImage generate(String text,int size) throws WriterException {
        var bits=new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, size, size);
        WritableImage image=new WritableImage(size,size);
        for(int y=0;y<size;y++) for(int x=0;x<size;x++) image.getPixelWriter().setColor(x,y,bits.get(x,y)?Color.web("#101827"):Color.WHITE);
        return image;
    }
}
