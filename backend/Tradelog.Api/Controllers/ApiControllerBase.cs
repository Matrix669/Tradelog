using Microsoft.AspNetCore.Mvc;

namespace Tradelog.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class ApiControllerBase : ControllerBase;