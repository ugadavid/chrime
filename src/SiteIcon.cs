using System.Buffers.Binary;
using System.IO;
using System.Security.Cryptography;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using Microsoft.Data.Sqlite;

namespace Chrime;

internal static class SiteIcon
{
    internal const int MaxBytes=65536, Side=24;
    public static byte[]? Embedded(string? value)
    {
        const string prefix="data:image/png;base64,";
        if(value==null || value.Length>prefix.Length+(MaxBytes+2)/3*4 || !value.StartsWith(prefix,StringComparison.OrdinalIgnoreCase))return null;
        try{return Pixels(Convert.FromBase64String(value[prefix.Length..]));}
        catch(FormatException){return null;}
    }
    public static byte[]? Pixels(byte[] bytes)
    {
        ReadOnlySpan<byte> signature=[137,80,78,71,13,10,26,10];
        if(bytes.Length is <45 or >MaxBytes || !bytes.AsSpan(0,8).SequenceEqual(signature))return null;
        using var clean=new MemoryStream();
        clean.Write(signature);
        var offset=8;bool end=false;
        while(offset<=bytes.Length-12){
            var size=BinaryPrimitives.ReadUInt32BigEndian(bytes.AsSpan(offset));
            if(size>bytes.Length-offset-12)return null;
            uint crc=uint.MaxValue;
            foreach(byte b in bytes.AsSpan(offset+4,(int)size+4)){
                crc^=b;
                for(int i=0;i<8;i++)crc=(crc>>1)^((crc&1)==0?0u:0xedb88320u);
            }
            if(~crc!=BinaryPrimitives.ReadUInt32BigEndian(bytes.AsSpan(offset+8+(int)size)))return null;
            var type=bytes.AsSpan(offset+4,4);
            if(offset==8){
                if(!type.SequenceEqual("IHDR"u8)||size!=13)return null;
                var width=BinaryPrimitives.ReadUInt32BigEndian(bytes.AsSpan(offset+8));
                var height=BinaryPrimitives.ReadUInt32BigEndian(bytes.AsSpan(offset+12));
                if(width is 0 or >128 || height is 0 or >128)return null;
            }else if(type.SequenceEqual("IHDR"u8))return null;
            var keep=type.SequenceEqual("IHDR"u8)||type.SequenceEqual("PLTE"u8)||type.SequenceEqual("tRNS"u8)||type.SequenceEqual("IDAT"u8)||type.SequenceEqual("IEND"u8);
            if(!keep && (type[0]&32)==0)return null;
            if(keep)clean.Write(bytes,offset,(int)size+12);
            offset+=(int)size+12;
            if(type.SequenceEqual("IEND"u8)){end=size==0&&offset==bytes.Length;break;}
        }
        if(!end)return null;
        try{
            clean.Position=0;
            var frame=new PngBitmapDecoder(clean,BitmapCreateOptions.IgnoreColorProfile,BitmapCacheOption.OnLoad).Frames[0];
            double scale=Math.Min((double)Side/frame.PixelWidth,(double)Side/frame.PixelHeight);
            var image=new FormatConvertedBitmap(new TransformedBitmap(frame,new ScaleTransform(scale,scale)),PixelFormats.Bgra32,null,0);
            var output=new byte[Side*Side*4];
            int start=((Side-image.PixelHeight)/2*Side+(Side-image.PixelWidth)/2)*4;
            image.CopyPixels(System.Windows.Int32Rect.Empty,output,Side*4,start);
            return output;
        }catch(Exception e) when(e is IOException or FormatException or NotSupportedException or ArgumentException or InvalidOperationException or System.Runtime.InteropServices.COMException){return null;}
    }
    public static byte[] Png(byte[] pixels){
        var encoder=new PngBitmapEncoder();
        encoder.Frames.Add(BitmapFrame.Create(BitmapSource.Create(Side,Side,96,96,PixelFormats.Bgra32,null,pixels,Side*4)));
        using var stream=new MemoryStream();encoder.Save(stream);return stream.ToArray();
    }
}
internal sealed partial class Library
{
    string StoreIcon(byte[] pixels,SqliteTransaction tx){
        var key=Convert.ToHexString(SHA256.HashData(pixels));
        Exec("INSERT OR IGNORE INTO icon_image VALUES($p0,$p1)",tx,key,pixels);
        return key;
    }
    public byte[]? IconPng(string key)=>Scalar("SELECT pixels FROM icon_image WHERE hash=$p0",null,key) is byte[] pixels?SiteIcon.Png(pixels):null;
    public void ManualIcon(long resource,byte[]? pixels){
        OpenUrl(resource);
        using var tx=db.BeginTransaction();
        if(pixels==null)Exec("DELETE FROM manual_icon WHERE resource=$p0",tx,resource);
        else Exec("INSERT OR REPLACE INTO manual_icon VALUES($p0,$p1)",tx,resource,StoreIcon(pixels,tx));
        tx.Commit();
    }
}
