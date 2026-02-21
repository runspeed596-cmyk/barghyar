package com.iliyadev.springboot.controllers.customers

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.services.otp.OtpService
import com.iliyadev.springboot.utils.ServiceResponse
import com.iliyadev.springboot.utils.UserUtil.Companion.getCurrentUsername
import com.iliyadev.springboot.utils.exceptions.NotfoundExceptions
import com.iliyadev.springboot.viewmodels.UserViewModel
import jakarta.servlet.http.HttpServletRequest
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/user")
class UserController {

    @Autowired
    private lateinit var service: UserService

    @Autowired
    private lateinit var jwtUtil: JwtTokenUtils
    
    @Autowired
    private lateinit var otpService: OtpService

    @GetMapping("/{id}")
    fun getById(request: HttpServletRequest): ServiceResponse<User> {
        return try {
            val currentUser = getCurrentUsername(jwtUtil,request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val data = service.getByUsername(currentUser) ?: throw NotfoundExceptions("اطلاعات کاربر یافت نشد")
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: NotfoundExceptions) {
            ServiceResponse(status = HttpStatus.NOT_FOUND, message = e.message!!)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message!!)
        }
    }

    @PostMapping("/login")
    fun login(@RequestBody user: UserViewModel): ServiceResponse<UserViewModel> {
        return try {
            println("DEBUG LOGIN: Attempting login for username='${user.username}'")
            
            // Try login with username first
            var data = service.getUserByUserAndPas(user.username, user.password)
            println("DEBUG LOGIN: getUserByUserAndPas result: ${data != null}")
            
            // If username login fails, try national ID
            if (data == null && user.username.length == 10 && user.username.all { it.isDigit() }) {
                println("DEBUG LOGIN: Trying national ID login for nationalId='${user.username}'")
                data = service.getUserByNationalIdAndPassword(user.username, user.password)
                println("DEBUG LOGIN: getUserByNationalIdAndPassword result: ${data != null}")
            }
            
            // Also try finding by nationalId directly (for users registered with new system)
            if (data == null) {
                println("DEBUG LOGIN: Trying direct nationalId lookup")
                val userByNationalId = service.getByNationalId(user.username)
                if (userByNationalId != null) {
                    println("DEBUG LOGIN: Found user by nationalId, username=${userByNationalId.username}, checking password...")
                    // Try with the actual username
                    data = service.getUserByUserAndPas(userByNationalId.username, user.password)
                    println("DEBUG LOGIN: Password check result: ${data != null}")
                }
            }
            
            if (data == null) {
                throw NotfoundExceptions("نام کاربری/کد ملی یا رمز عبور اشتباه است")
            }
            
            println("DEBUG LOGIN: Login successful for user id=${data.id}")
            val vm = UserViewModel(data)
            vm.token = jwtUtil.generateToken(vm)!!
            ServiceResponse(listOf(vm), HttpStatus.OK)
        } catch (e: NotfoundExceptions) {
            println("DEBUG LOGIN: NotfoundExceptions: ${e.message}")
            ServiceResponse(status = HttpStatus.NOT_FOUND, message = e.message!!)
        } catch (e: Exception) {
            println("DEBUG LOGIN: Exception: ${e.message}")
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message!!)
        }
    }


    @PostMapping("/register")
    fun addUser(@RequestBody user: UserViewModel): ServiceResponse<UserViewModel> {
        return try {
            val data = service.insert(user.convertToUser())
            val vm = UserViewModel(data)
            vm.token = jwtUtil.generateToken(vm)!!
            ServiceResponse(listOf(vm), HttpStatus.OK)
        } catch (e: NotfoundExceptions) {
            ServiceResponse(status = HttpStatus.NOT_FOUND, message = e.message!!)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message!!)
        }
    }

    @PutMapping("/update")
    fun editUser(@RequestBody user: UserViewModel,request: HttpServletRequest): ServiceResponse<User?> {
        return try {
            val currentUser = getCurrentUsername(jwtUtil,request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val data = service.update(user.convertToUser(),currentUser)?: throw NotfoundExceptions("data not found")
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: NotfoundExceptions) {
            ServiceResponse(status = HttpStatus.NOT_FOUND, message = e.message!!)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message!!)
        }
    }
    
    // POST version for profile completion form (frontend sends POST)
    @PostMapping("/update")
    fun updateProfile(@RequestBody user: UserViewModel, request: HttpServletRequest): ServiceResponse<User?> {
        println("DEBUG: Incoming updateProfile request. Name: ${user.fullName}, Bio: ${user.bio}, Skills: ${user.skills}, NID: ${user.nationalId}")
        return editUser(user, request)
    }

    @PutMapping("/changePassword")
    fun changePassword(@RequestBody user: UserViewModel,request: HttpServletRequest): ServiceResponse<User?> {
        val currentUser = getCurrentUsername(jwtUtil,request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
        return try {
            val data = service.changePassword(user.convertToUser(),user.oldPassword,user.repeatPassword,currentUser)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: NotfoundExceptions) {
            ServiceResponse(status = HttpStatus.NOT_FOUND, message = e.message!!)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message!!)
        }
    }

    @PostMapping("/switch-role")
    fun switchRole(request: HttpServletRequest): ServiceResponse<UserViewModel> {
        return try {
            val currentUser = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val data = service.switchRole(currentUser) ?: throw NotfoundExceptions("User not found")
            val vm = UserViewModel(data)
            vm.token = jwtUtil.generateToken(vm)!! // Re-issue token with new role
            ServiceResponse(listOf(vm), HttpStatus.OK, message = "نقش شما با موفقیت تغییر کرد")
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا در تغییر نقش")
        }
    }




    @PostMapping("/profile-image")
    fun uploadProfileImage(
        @RequestParam("file") file: org.springframework.web.multipart.MultipartFile,
        request: HttpServletRequest
    ): ServiceResponse<String> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = service.getByUsername(username)
            if (user != null) {
                val imageUrl = service.uploadProfileImage(file, user.id)
                if (imageUrl != null) {
                    ServiceResponse(listOf(imageUrl), HttpStatus.OK)
                } else {
                    ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "خطا در آپلود تصویر")
                }
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    @PostMapping("/upload-image")
    fun uploadGenericImage(
        @RequestParam("file") file: org.springframework.web.multipart.MultipartFile,
        @RequestParam(required = false, defaultValue = "img") prefix: String,
        request: HttpServletRequest
    ): ServiceResponse<String> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = service.getByUsername(username)
            if (user != null) {
                // Use generic method that DOES NOT update user entity
                val imageUrl = service.uploadImageGeneric(file, user.id, prefix)
                if (imageUrl != null) {
                    ServiceResponse(listOf(imageUrl), HttpStatus.OK)
                } else {
                    ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "خطا در آپلود تصویر")
                }
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // ========== OTP Authentication Endpoints ==========
    
    /**
     * بررسی وجود شماره تلفن در سیستم
     * @return exists: true اگر کاربر ثبت‌نام شده باشد
     */
    @GetMapping("/check-phone")
    fun checkPhone(@RequestParam phone: String): ServiceResponse<Map<String, Any>> {
        return try {
            val user = service.getByPhone(phone)
            val exists = user != null
            ServiceResponse(
                listOf(mapOf("exists" to exists, "phone" to phone)),
                HttpStatus.OK
            )
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا")
        }
    }
    
    /**
     * ارسال کد OTP برای ورود
     * فقط برای کاربران ثبت‌نام شده
     */
    @PostMapping("/send-otp")
    fun sendOtp(@RequestBody request: Map<String, String>): ServiceResponse<Map<String, Any>> {
        return try {
            val phone = request["phone"] ?: throw Exception("شماره تلفن الزامی است")
            
            // بررسی ثبت‌نام بودن کاربر
            val user = service.getByPhone(phone)
            if (user == null) {
                return ServiceResponse(
                    status = HttpStatus.NOT_FOUND,
                    message = "کاربری با این شماره یافت نشد. لطفا ابتدا ثبت‌نام کنید."
                )
            }
            
            // ارسال OTP
            val sent = otpService.sendOtp(phone, OtpService.OTP_TYPE_LOGIN)
            if (sent) {
                ServiceResponse(
                    listOf(mapOf("sent" to true, "phone" to phone)),
                    HttpStatus.OK,
                    message = "کد تایید ارسال شد"
                )
            } else {
                ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = "خطا در ارسال کد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا")
        }
    }
    
    /**
     * تایید OTP و ورود
     */
    @PostMapping("/verify-otp")
    fun verifyOtp(@RequestBody request: Map<String, String>): ServiceResponse<UserViewModel> {
        return try {
            val phone = request["phone"] ?: throw Exception("شماره تلفن الزامی است")
            val code = request["code"] ?: throw Exception("کد تایید الزامی است")
            
            // تایید کد OTP
            val isValid = otpService.verifyOtp(phone, code)
            if (!isValid) {
                return ServiceResponse(
                    status = HttpStatus.BAD_REQUEST,
                    message = "کد تایید نامعتبر یا منقضی شده است"
                )
            }
            
            // پیدا کردن کاربر و ایجاد توکن
            val user = service.getByPhone(phone)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "کاربر یافت نشد")
            
            // علامت‌گذاری شماره تلفن به عنوان تایید شده (در صورتی که نیست)
            if (!user.isPhoneVerified) {
                user.isPhoneVerified = true
                service.repository.save(user)
            }
            
            val vm = UserViewModel(user)
            vm.token = jwtUtil.generateToken(vm)!!
            
            ServiceResponse(listOf(vm), HttpStatus.OK, message = "ورود موفق")
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا")
        }
    }
    
    /**
     * ثبت‌نام اولیه و ارسال OTP
     * کاربر باید OTP را تایید کند تا ثبت‌نام کامل شود
     * نیاز به کد ملی + رمز عبور + (شماره تلفن یا ایمیل)
     */
    @PostMapping("/register-with-otp")
    fun registerWithOtp(@RequestBody user: UserViewModel): ServiceResponse<Map<String, Any>> {
        println("DEBUG REGISTER: Received - nationalId='${user.nationalId}', username='${user.username}', password='${user.password?.take(10)}...', phone='${user.phone}'")
        return try {
            // بررسی کپچا
            if (user.captchaId.isNullOrBlank() || user.captchaCode.isNullOrBlank()) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "کد امنیتی الزامی است")
            }
            
            val captchaEntry = com.iliyadev.springboot.controllers.common.CaptchaController.captchaCache[user.captchaId!!]
            if (captchaEntry == null || captchaEntry.expiryTime < System.currentTimeMillis()) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "کد امنیتی منقضی شده است. لطفا مجدد تلاش کنید.")
            }
            
            if (!captchaEntry.code.equals(user.captchaCode, ignoreCase = true)) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "کد امنیتی اشتباه است")
            }
            
            // کد استفاده شده را حذف کنید (اختیاری برای امنیت بیشتر)
            // com.iliyadev.springboot.controllers.common.CaptchaController.captchaCache.remove(user.captchaId!!)

            // بررسی کد ملی
            if (user.nationalId.isNullOrBlank()) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "کد ملی الزامی است")
            }
            
            // بررسی رمز عبور
            if (user.password.isNullOrBlank()) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "رمز عبور الزامی است")
            }
            
            // بررسی شماره تلفن یا ایمیل
            if (user.phone.isNullOrBlank() && user.email.isNullOrBlank()) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "شماره تلفن یا ایمیل برای تایید هویت الزامی است")
            }
            
            // بررسی عدم تکراری بودن کد ملی
            val existingNationalId = service.getByNationalId(user.nationalId!!)
            if (existingNationalId != null) {
                return ServiceResponse(status = HttpStatus.CONFLICT, message = "کاربری با این کد ملی قبلا ثبت‌نام کرده است")
            }
            
            // بررسی عدم تکراری بودن شماره تلفن
            if (!user.phone.isNullOrBlank()) {
                val existingPhone = service.getByPhone(user.phone!!)
                if (existingPhone != null) {
                    return ServiceResponse(status = HttpStatus.CONFLICT, message = "کاربری با این شماره قبلا ثبت‌نام کرده است")
                }
            }
            
            // استفاده از username از درخواست یا کد ملی به عنوان نام کاربری
            val userToInsert = user.convertToUser()
            userToInsert.username = if (!user.username.isNullOrBlank()) user.username else user.nationalId!!
            userToInsert.nationalId = user.nationalId
            
            // ذخیره کاربر
            val data = service.insert(userToInsert)
            
            // ارسال OTP به شماره تلفن یا ایمیل
            val verificationTarget = user.phone ?: user.email!!
            val sent = otpService.sendOtp(verificationTarget, OtpService.OTP_TYPE_REGISTER)
            
            ServiceResponse(
                listOf(mapOf(
                    "pending" to true,
                    "phone" to (user.phone ?: ""),
                    "email" to (user.email ?: ""),
                    "userId" to data.id,
                    "otpSent" to sent
                )),
                HttpStatus.OK,
                message = "کد تایید ارسال شد. لطفا کد را وارد کنید."
            )
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا در ثبت‌نام")
        }
    }
    
    /**
     * تکمیل ثبت‌نام با تایید OTP
     */
    @PostMapping("/complete-registration")
    fun completeRegistration(@RequestBody request: Map<String, String>): ServiceResponse<UserViewModel> {
        return try {
            val phone = request["phone"] ?: throw Exception("شماره تلفن الزامی است")
            val code = request["code"] ?: throw Exception("کد تایید الزامی است")
            
            // تایید کد OTP
            val isValid = otpService.verifyOtp(phone, code)
            if (!isValid) {
                return ServiceResponse(
                    status = HttpStatus.BAD_REQUEST,
                    message = "کد تایید نامعتبر یا منقضی شده است"
                )
            }
            
            // پیدا کردن کاربر و ایجاد توکن
            val user = service.getByPhone(phone)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "کاربر یافت نشد")
            
            // علامت‌گذاری شماره تلفن به عنوان تایید شده
            user.isPhoneVerified = true
            service.repository.save(user)
            
            val vm = UserViewModel(user)
            vm.token = jwtUtil.generateToken(vm)!!
            
            ServiceResponse(listOf(vm), HttpStatus.OK, message = "ثبت‌نام با موفقیت انجام شد")
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا")
        }
    }
    
    /**
     * ارسال مجدد OTP
     */
    @PostMapping("/resend-otp")
    fun resendOtp(@RequestBody request: Map<String, String>): ServiceResponse<Map<String, Any>> {
        return try {
            val phone = request["phone"] ?: throw Exception("شماره تلفن الزامی است")
            val type = request["type"] ?: OtpService.OTP_TYPE_LOGIN
            
            val sent = otpService.sendOtp(phone, type)
            if (sent) {
                ServiceResponse(
                    listOf(mapOf("sent" to true, "phone" to phone)),
                    HttpStatus.OK,
                    message = "کد تایید مجددا ارسال شد"
                )
            } else {
                ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = "خطا در ارسال کد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا")
        }
    }
    
    @Autowired
    private lateinit var notificationService: com.iliyadev.springboot.services.users.NotificationService
    
    /**
     * دریافت اعلان‌های کاربر
     */
    @GetMapping("/notifications")
    fun getNotifications(request: HttpServletRequest): ServiceResponse<com.iliyadev.springboot.models.users.Notification> {
        return try {
            val currentUser = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = service.getByUsername(currentUser)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "کاربر یافت نشد")
            
            val notifications = notificationService.getByUser(user.id, 0, 50)
            ServiceResponse(notifications.content, HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "خطا در دریافت اعلان‌ها")
        }
    }
}
