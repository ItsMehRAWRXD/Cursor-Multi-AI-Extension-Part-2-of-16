# Binary Path Handler for Payload Processing

param(
    [Parameter(Mandatory)][string]$binaryPath,
    [ValidateSet('c','cpp','asm','java')][string]$outputFormat = 'c'
)

function ConvertBinaryToArray($filePath, $format) {
    if (-not (Test-Path $filePath)) { throw "Binary file not found: $filePath" }
    
    $bytes = [IO.File]::ReadAllBytes($filePath)
    $name = [IO.Path]::GetFileNameWithoutExtension($filePath)
    
    switch($format) {
        'c' {
            $out = "unsigned char ${name}_data[] = {`n  "
            for($i=0; $i -lt $bytes.Length; $i++){
                $out += "0x{0:X2}" -f $bytes[$i]
                if($i -ne $bytes.Length-1){ $out += "," }
                if((($i+1) % 16) -eq 0){ $out += "`n  " }
            }
            return $out + "`n};`nunsigned int ${name}_size = $($bytes.Length);`n"
        }
        'cpp' {
            $out = "std::vector<uint8_t> ${name}_data = {`n  "
            for($i=0; $i -lt $bytes.Length; $i++){
                $out += "0x{0:X2}" -f $bytes[$i]
                if($i -ne $bytes.Length-1){ $out += "," }
                if((($i+1) % 16) -eq 0){ $out += "`n  " }
            }
            return $out + "`n};`n"
        }
        'asm' {
            $out = "${name}_data:`n"
            for($i=0; $i -lt $bytes.Length; $i++){
                if($i % 16 -eq 0){ $out += "    db " }
                $out += "0x{0:X2}" -f $bytes[$i]
                if($i -ne $bytes.Length-1 -and ($i+1) % 16 -ne 0){ $out += "," }
                if(($i+1) % 16 -eq 0){ $out += "`n" }
            }
            return $out + "`n${name}_size equ $($bytes.Length)`n"
        }
        'java' {
            $out = "byte[] ${name}Data = new byte[]{`n  "
            for($i=0; $i -lt $bytes.Length; $i++){
                $out += "(byte)0x{0:X2}" -f $bytes[$i]
                if($i -ne $bytes.Length-1){ $out += "," }
                if((($i+1) % 16) -eq 0){ $out += "`n  " }
            }
            return $out + "`n};`n"
        }
    }
}

# Process the binary file
$result = ConvertBinaryToArray $binaryPath $outputFormat
Write-Output $result