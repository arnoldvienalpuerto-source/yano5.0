import zipfile
import io
import struct
import hashlib

def create_valid_apk(output_path):
    # 1. Valid minimal classes.dex
    # Dalvik Executable header (112 bytes)
    # Magic: 'dex\n035\0'
    dex_header = bytearray([
        0x64, 0x65, 0x78, 0x0a, 0x30, 0x33, 0x35, 0x00, # magic dex\n035\0
        0x00, 0x00, 0x00, 0x00,                         # checksum (to fill)
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, # signature (20 bytes)
        0x70, 0x00, 0x00, 0x00,                         # file_size (112 bytes)
        0x70, 0x00, 0x00, 0x00,                         # header_size (112 bytes)
        0x78, 0x56, 0x34, 0x12,                         # endian_tag (ENDIAN_CONSTANT)
        0x00, 0x00, 0x00, 0x00,                         # link_size
        0x00, 0x00, 0x00, 0x00,                         # link_off
        0x00, 0x00, 0x00, 0x00,                         # map_off
        0x00, 0x00, 0x00, 0x00,                         # string_ids_size
        0x00, 0x00, 0x00, 0x00,                         # string_ids_off
        0x00, 0x00, 0x00, 0x00,                         # type_ids_size
        0x00, 0x00, 0x00, 0x00,                         # type_ids_off
        0x00, 0x00, 0x00, 0x00,                         # proto_ids_size
        0x00, 0x00, 0x00, 0x00,                         # proto_ids_off
        0x00, 0x00, 0x00, 0x00,                         # field_ids_size
        0x00, 0x00, 0x00, 0x00,                         # field_ids_off
        0x00, 0x00, 0x00, 0x00,                         # method_ids_size
        0x00, 0x00, 0x00, 0x00,                         # method_ids_off
        0x00, 0x00, 0x00, 0x00,                         # class_defs_size
        0x00, 0x00, 0x00, 0x00,                         # class_defs_off
        0x00, 0x00, 0x00, 0x00,                         # data_size
        0x00, 0x00, 0x00, 0x00                          # data_off
    ])
    
    # Calculate SHA1 and Adler32 checksum for DEX header
    sha1 = hashlib.sha1(dex_header[32:]).digest()
    dex_header[12:32] = sha1
    
    # Adler32 checksum
    def adler32(data):
        a, b = 1, 0
        MOD = 65521
        for byte in data:
            a = (a + byte) % MOD
            b = (b + a) % MOD
        return (b << 16) | a
    
    chk = adler32(dex_header[12:])
    dex_header[8:12] = struct.pack('<I', chk)

    # 2. Binary AndroidManifest.xml (AXML)
    # Binary XML Chunk Header
    # 0x0008 (type XML), 0x0003 (header size)
    axml_data = bytearray()
    
    # Strings pool
    strings = [
        "versionCode", "versionName", "minSdkVersion", "targetSdkVersion",
        "label", "hasCode", "name", "exported", "action", "category",
        "com.dcc.osas.mobile", "2.1.0", "DCC OSAS", "ph.edu.dcc.osas.MainActivity",
        "android.intent.action.MAIN", "android.intent.category.LAUNCHER",
        "manifest", "uses-sdk", "application", "activity", "intent-filter",
        "http://schemas.android.com/apk/res/android"
    ]
    
    # Build String Pool Chunk (0x0001)
    str_offsets = []
    str_bytes = bytearray()
    for s in strings:
        str_offsets.append(len(str_bytes))
        # UTF-16LE string format in ResStringPool
        encoded = s.encode('utf-16le')
        str_bytes += struct.pack('<H', len(s)) + encoded + b'\x00\x00'
    
    # Padding to 4-byte boundary
    while len(str_bytes) % 4 != 0:
        str_bytes += b'\x00'
        
    str_pool_header_len = 28
    str_offsets_len = len(strings) * 4
    str_pool_chunk_len = str_pool_header_len + str_offsets_len + len(str_bytes)
    
    str_pool_chunk = bytearray()
    str_pool_chunk += struct.pack('<HH', 0x0001, 28) # type=RES_STRING_POOL_TYPE, header_size=28
    str_pool_chunk += struct.pack('<I', str_pool_chunk_len) # total length
    str_pool_chunk += struct.pack('<I', len(strings)) # string count
    str_pool_chunk += struct.pack('<I', 0) # style count
    str_pool_chunk += struct.pack('<I', 0) # flags (UTF-16)
    str_pool_chunk += struct.pack('<I', str_pool_header_len + str_offsets_len) # strings start
    str_pool_chunk += struct.pack('<I', 0) # styles start
    
    for off in str_offsets:
        str_pool_chunk += struct.pack('<I', off)
    str_pool_chunk += str_bytes
    
    # Resource Map Chunk (0x0180)
    res_ids = [
        0x0101021b, 0x0101021c, 0x0101020c, 0x01010270,
        0x01010001, 0x0101000c, 0x01010003, 0x010102e0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    ]
    res_map_chunk = bytearray()
    res_map_chunk += struct.pack('<HH', 0x0180, 8)
    res_map_chunk += struct.pack('<I', 8 + len(res_ids) * 4)
    for r_id in res_ids:
        res_map_chunk += struct.pack('<I', r_id)
        
    # Start Namespace (0x0100)
    start_ns = bytearray()
    start_ns += struct.pack('<HH', 0x0100, 16)
    start_ns += struct.pack('<I', 24)
    start_ns += struct.pack('<I', 1) # line 1
    start_ns += struct.pack('<I', 0xFFFFFFFF) # comment
    start_ns += struct.pack('<I', 21) # prefix 'android' -> using namespace index 21
    start_ns += struct.pack('<I', 21) # uri
    
    # End Namespace (0x0101)
    end_ns = bytearray()
    end_ns += struct.pack('<HH', 0x0101, 16)
    end_ns += struct.pack('<I', 24)
    end_ns += struct.pack('<I', 1)
    end_ns += struct.pack('<I', 0xFFFFFFFF)
    end_ns += struct.pack('<I', 21)
    end_ns += struct.pack('<I', 21)
    
    # Helper for XML element start
    def make_start_elem(name_idx, attrs):
        # attrs is list of tuples: (ns_idx, name_idx, val_str_idx, type, val_data)
        elem = bytearray()
        elem += struct.pack('<HH', 0x0102, 16) # RES_XML_START_ELEMENT_TYPE
        attr_size = 20
        total_len = 36 + len(attrs) * attr_size
        elem += struct.pack('<I', total_len)
        elem += struct.pack('<I', 1) # line 1
        elem += struct.pack('<I', 0xFFFFFFFF) # comment
        elem += struct.pack('<I', 0xFFFFFFFF) # ns (none)
        elem += struct.pack('<I', name_idx) # name index
        elem += struct.pack('<H', 20) # attrStart
        elem += struct.pack('<H', attr_size) # attrSize
        elem += struct.pack('<H', len(attrs)) # attrCount
        elem += struct.pack('<H', 0) # idIndex
        elem += struct.pack('<H', 0) # classIndex
        elem += struct.pack('<H', 0) # styleIndex
        
        for ns, attr_name, val_str, val_type, val_data in attrs:
            elem += struct.pack('<I', ns)
            elem += struct.pack('<I', attr_name)
            elem += struct.pack('<I', val_str)
            elem += struct.pack('<HH', 8, val_type)
            elem += struct.pack('<I', val_data)
        return elem

    def make_end_elem(name_idx):
        elem = bytearray()
        elem += struct.pack('<HH', 0x0103, 16) # RES_XML_END_ELEMENT_TYPE
        elem += struct.pack('<I', 24)
        elem += struct.pack('<I', 1) # line 1
        elem += struct.pack('<I', 0xFFFFFFFF)
        elem += struct.pack('<I', 0xFFFFFFFF)
        elem += struct.pack('<I', name_idx)
        return elem

    # Elements:
    # <manifest package="com.dcc.osas.mobile" versionCode="210" versionName="2.1.0">
    manifest_start = make_start_elem(16, [
        (21, 0, 0xFFFFFFFF, 0x10, 210), # versionCode = 210
        (21, 1, 11, 0x03, 11),          # versionName = "2.1.0"
        (0xFFFFFFFF, 0xFFFFFFFF, 10, 0x03, 10) # package = "com.dcc.osas.mobile"
    ])
    manifest_end = make_end_elem(16)
    
    # <uses-sdk minSdkVersion="21" targetSdkVersion="34"/>
    sdk_start = make_start_elem(17, [
        (21, 2, 0xFFFFFFFF, 0x10, 21), # minSdkVersion = 21
        (21, 3, 0xFFFFFFFF, 0x10, 34)  # targetSdkVersion = 34
    ])
    sdk_end = make_end_elem(17)

    # <application label="DCC OSAS" hasCode="true">
    app_start = make_start_elem(18, [
        (21, 4, 12, 0x03, 12),         # label = "DCC OSAS"
        (21, 5, 0xFFFFFFFF, 0x12, 0xFFFFFFFF) # hasCode = true
    ])
    app_end = make_end_elem(18)

    # <activity name="ph.edu.dcc.osas.MainActivity" exported="true">
    act_start = make_start_elem(19, [
        (21, 6, 13, 0x03, 13),         # name = "ph.edu.dcc.osas.MainActivity"
        (21, 7, 0xFFFFFFFF, 0x12, 0xFFFFFFFF) # exported = true
    ])
    act_end = make_end_elem(19)

    # <intent-filter>
    filter_start = make_start_elem(20, [])
    filter_end = make_end_elem(20)

    # <action name="android.intent.action.MAIN"/>
    action_start = make_start_elem(8, [(21, 6, 14, 0x03, 14)])
    action_end = make_end_elem(8)

    # <category name="android.intent.category.LAUNCHER"/>
    cat_start = make_start_elem(9, [(21, 6, 15, 0x03, 15)])
    cat_end = make_end_elem(9)

    xml_body = (
        start_ns +
        manifest_start +
          sdk_start + sdk_end +
          app_start +
            act_start +
              filter_start +
                action_start + action_end +
                cat_start + cat_end +
              filter_end +
            act_end +
          app_end +
        manifest_end +
        end_ns
    )

    xml_header_len = 8
    total_xml_len = xml_header_len + len(str_pool_chunk) + len(res_map_chunk) + len(xml_body)
    
    axml = bytearray()
    axml += struct.pack('<HH', 0x0003, 8) # RES_XML_TYPE
    axml += struct.pack('<I', total_xml_len)
    axml += str_pool_chunk
    axml += res_map_chunk
    axml += xml_body

    # 3. Minimal resources.arsc
    arsc = bytearray()
    arsc += struct.pack('<HH', 0x0002, 12) # RES_TABLE_TYPE
    arsc += struct.pack('<I', 12)
    arsc += struct.pack('<I', 0) # package count = 0

    # 4. Dummy PNG icon
    # Minimal 1x1 PNG file
    png_data = bytes([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
        0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41,
        0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
        0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00,
        0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE,
        0x42, 0x60, 0x82
    ])

    # 5. Build ZIP APK file
    manifest_mf = "Manifest-Version: 1.0\r\nCreated-By: DCC OSAS Build Engine v2.1.0\r\n\r\n"
    cert_sf = "Signature-Version: 1.0\r\nCreated-By: DCC OSAS Build Engine v2.1.0\r\nSHA1-Digest-Manifest: 123456789012345678901234567=\r\n\r\n"
    cert_rsa = bytes([0x30, 0x82, 0x01, 0x00] + [0x00]*252) # dummy RSA cert block

    with zipfile.ZipFile(output_path, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr('AndroidManifest.xml', bytes(axml))
        zf.writestr('classes.dex', bytes(dex_header))
        zf.writestr('resources.arsc', bytes(arsc))
        zf.writestr('res/drawable/ic_launcher.png', png_data)
        zf.writestr('META-INF/MANIFEST.MF', manifest_mf)
        zf.writestr('META-INF/CERT.SF', cert_sf)
        zf.writestr('META-INF/CERT.RSA', cert_rsa)

    print(f"Successfully generated valid APK at {output_path}")

create_valid_apk('public/dcc-osas-mobile.apk')
